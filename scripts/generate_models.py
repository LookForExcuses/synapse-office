import math
import os
import random
import bpy
from mathutils import Euler

OUT_DIR = "/Users/oleggaponov/.gemini/antigravity/scratch/synapse-office/public/models"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_concrete_image(name="ConcreteTex", size=512, base=204, spread=18):
    img = bpy.data.images.new(name, width=size, height=size)
    rng = random.Random(42)
    pixels = [0.0] * (size * size * 4)
    for y in range(size):
        row_band = -0.025 if (y % 128 < 2) else 0.0
        for x in range(size):
            col_band = -0.025 if (x % 128 < 2) else 0.0
            grain = rng.randint(-spread, spread) / 255.0
            # Architectural tie-rod holes in concrete panels
            dx = (x % 128) - 64
            dy = (y % 128) - 64
            hole = -0.14 if (dx * dx + dy * dy) < 9 else 0.0
            v = max(0.25, min(0.96, base / 255.0 + grain + row_band + col_band + hole))
            idx = (y * size + x) * 4
            pixels[idx] = v
            pixels[idx + 1] = v * 0.992
            pixels[idx + 2] = v * 0.975
            pixels[idx + 3] = 1.0
    img.pixels = pixels
    img.pack()
    return img


def make_mat(name, color, roughness=0.7, metallic=0.0, emission=None, emission_strength=0.0, alpha=1.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(mat, "blend_method"):
            mat.blend_method = "BLEND"
    if emission is not None and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def make_concrete_mat(name, base_val=204):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = 0.88

    img = make_concrete_image(f"{name}_Img", size=512, base=base_val, spread=14)
    tex = nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex_coord = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (2.0, 2.0, 2.0)

    links.new(tex_coord.outputs["Generated"], mapping.inputs["Vector"])
    links.new(mapping.outputs["Vector"], tex.inputs["Vector"])
    links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


# Convert Three.js Y-up (x, y_up, z_front) -> Blender Z-up (x, -z_front, y_up)
def b_pos(x, y_up, z_front):
    return (x, -z_front, y_up)


def b_size(sx, sy_up, sz_front):
    return (sx, sz_front, sy_up)


def add_bevel(obj, width=0.014, segments=2):
    mod = obj.modifiers.new(name="Bevel", type="BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)


def add_box(name, size_yup, loc_yup, mat, bevel=0.012, rot_yup=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = b_size(*size_yup)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=2)
    obj.data.materials.append(mat)
    # Apply Three.js style rotation (rx, ry_up, rz) -> Blender (rx, -rz, ry_up)
    obj.rotation_euler = Euler((rot_yup[0], -rot_yup[2], rot_yup[1]), "XYZ")
    obj.location = b_pos(*loc_yup)
    if parent is not None:
        obj.parent = parent
    return obj


def add_cyl(name, radius, depth, loc_yup, mat, vertices=24, rot_yup=(0, 0, 0), bevel=0.004, parent=None):
    # Blender cylinder is aligned along local Z (which is Y_up in Three.js after export!)
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    if bevel > 0:
        add_bevel(obj, width=bevel, segments=2)
    obj.data.materials.append(mat)
    obj.rotation_euler = Euler((rot_yup[0], -rot_yup[2], rot_yup[1]), "XYZ")
    obj.location = b_pos(*loc_yup)
    if parent is not None:
        obj.parent = parent
    return obj


def add_sphere(name, radius, loc_yup, mat, scale_yup=(1, 1, 1), segments=20, rings=14, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=radius, location=(0, 0, 0))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = b_size(*scale_yup)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for poly in obj.data.polygons:
        poly.use_smooth = True
    obj.data.materials.append(mat)
    obj.location = b_pos(*loc_yup)
    if parent is not None:
        obj.parent = parent
    return obj


def build_office_room():
    clear_scene()

    concrete_floor = make_concrete_mat("ConcreteFloor", base_val=208)
    concrete_wall = make_concrete_mat("ConcreteWall", base_val=192)
    steel_mat = make_mat("BrushedSteel", (0.46, 0.47, 0.48), roughness=0.30, metallic=0.75)
    dark_steel = make_mat("DarkSteel", (0.14, 0.15, 0.16), roughness=0.36, metallic=0.68)
    desk_top = make_mat("DeskMatte", (0.87, 0.86, 0.84), roughness=0.45, metallic=0.04)
    silver_alu = make_mat("SilverAlu", (0.83, 0.84, 0.85), roughness=0.24, metallic=0.84)
    screen_glow = make_mat("ScreenWarm", (0.99, 0.86, 0.62), roughness=0.2, emission=(1.0, 0.78, 0.40), emission_strength=1.3)
    niche_glow = make_mat("NicheGlow", (0.99, 0.96, 0.91), roughness=0.4, emission=(1.0, 0.95, 0.86), emission_strength=0.92)
    amber_led = make_mat("AmberLED", (0.96, 0.62, 0.08), roughness=0.2, emission=(0.96, 0.62, 0.08), emission_strength=2.2)
    green_led = make_mat("GreenLED", (0.18, 0.76, 0.42), roughness=0.2, emission=(0.18, 0.76, 0.42), emission_strength=1.8)
    glass_mat = make_mat("GlassPane", (0.82, 0.88, 0.92), roughness=0.08, metallic=0.05, alpha=0.24)
    soil_mat = make_mat("Soil", (0.18, 0.15, 0.12), roughness=0.95)
    leaf_mat = make_mat("PlantLeaf", (0.20, 0.39, 0.22), roughness=0.66)
    pot_white = make_mat("WhitePot", (0.90, 0.89, 0.86), roughness=0.55)
    leather_dark = make_mat("LeatherDark", (0.16, 0.16, 0.16), roughness=0.52)

    # 1. Master Concrete Floor Slab (12.4m x 12.4m, top at y=0)
    add_box("FloorSlab", (12.4, 0.36, 12.4), (0.0, -0.18, 0.0), concrete_floor, bevel=0.025)

    # Subtle steel floor zone inlays marking the 4 departments & central walkways
    add_box("FloorGridX", (12.1, 0.008, 0.045), (0.0, 0.004, 0.0), dark_steel, bevel=0.002)
    add_box("FloorGridZ", (0.045, 0.008, 12.1), (0.0, 0.004, 0.0), dark_steel, bevel=0.002)

    # 2. Outer Architectural Concrete Walls (West x=-6.08, North z=-6.08)
    add_box("OuterLeftWall", (0.24, 2.92, 12.4), (-6.08, 1.46, 0.0), concrete_wall, bevel=0.02)

    # Back wall with two architectural recessed showcase bays:
    # R&D bay (x: -4.9 .. -0.9), Content showcase bay (x: +0.9 .. +5.5)
    add_box("BackWallLeft", (1.20, 2.92, 0.24), (-5.50, 1.46, -6.08), concrete_wall, bevel=0.018)
    add_box("BackWallCenter", (1.80, 2.92, 0.24), (0.0, 1.46, -6.08), concrete_wall, bevel=0.018)
    add_box("BackWallRight", (0.70, 2.92, 0.24), (5.85, 1.46, -6.08), concrete_wall, bevel=0.018)

    # R&D Niche
    add_box("RndWallBottom", (4.0, 0.62, 0.24), (-2.90, 0.31, -6.08), concrete_wall, bevel=0.015)
    add_box("RndWallTop", (4.0, 0.56, 0.24), (-2.90, 2.64, -6.08), concrete_wall, bevel=0.015)
    add_box("RndBacking", (4.0, 1.76, 0.10), (-2.90, 1.50, -6.18), concrete_wall, bevel=0.01)
    add_box("RndGlow", (3.85, 1.60, 0.02), (-2.90, 1.50, -6.12), niche_glow, bevel=0.005)

    # Content Showcase Niche
    add_box("ContentWallBottom", (4.6, 0.62, 0.24), (3.20, 0.31, -6.08), concrete_wall, bevel=0.015)
    add_box("ContentWallTop", (4.6, 0.56, 0.24), (3.20, 2.64, -6.08), concrete_wall, bevel=0.015)
    add_box("ContentBacking", (4.6, 1.76, 0.10), (3.20, 1.50, -6.18), concrete_wall, bevel=0.01)
    add_box("ContentGlow", (4.45, 1.60, 0.02), (3.20, 1.50, -6.12), niche_glow, bevel=0.005)

    # 3. Inner Connected Partitions along X=0 and Z=0 with 4 wide 1.8m portals
    def add_portal_frame(name, cx, cz, width, is_z_axis=False):
        rot = (0, math.pi / 2, 0) if is_z_axis else (0, 0, 0)
        root = bpy.data.objects.new(name, None)
        bpy.context.scene.collection.objects.link(root)
        root.location = b_pos(cx, 0.0, cz)
        root.rotation_euler = Euler((0.0, 0.0, rot[1]), "XYZ")
        add_box(f"{name}_L", (0.06, 2.15, 0.22), (-width / 2, 1.075, 0), dark_steel, bevel=0.005, parent=root)
        add_box(f"{name}_R", (0.06, 2.15, 0.22), (width / 2, 1.075, 0), dark_steel, bevel=0.005, parent=root)
        add_box(f"{name}_Top", (width + 0.06, 0.07, 0.22), (0, 2.14, 0), dark_steel, bevel=0.005, parent=root)

    # Vertical divider x = 0 (separates West & East departments)
    # North solid segment z: -5.96 .. -3.65 (len 2.31, center -4.805)
    add_box("InnerNS_North", (0.20, 2.18, 2.31), (0.0, 1.09, -4.805), concrete_wall, bevel=0.015)
    # North doorway gap z: -3.65 .. -1.85 (width 1.80, center -2.75)
    add_portal_frame("Portal_North", 0.0, -2.75, 1.80, is_z_axis=True)
    # Center glazed concrete partition z: -1.85 .. +1.55 (len 3.40, center -0.15)
    add_box("InnerNS_MidBase", (0.20, 0.72, 3.40), (0.0, 0.36, -0.15), concrete_wall, bevel=0.014)
    add_box("InnerNS_MidGlass", (0.03, 1.40, 3.32), (0.0, 1.42, -0.15), glass_mat, bevel=0.003)
    add_box("InnerNS_MidRail", (0.08, 0.05, 3.40), (0.0, 2.14, -0.15), dark_steel, bevel=0.004)
    # South doorway gap z: +1.55 .. +3.35 (width 1.80, center +2.45)
    add_portal_frame("Portal_South", 0.0, 2.45, 1.80, is_z_axis=True)
    # Front low architectural plinth z: +3.35 .. +5.95 (len 2.60, center +4.65)
    add_box("InnerNS_FrontLow", (0.20, 0.88, 2.60), (0.0, 0.44, 4.65), concrete_wall, bevel=0.014)
    add_box("InnerNS_FrontGlass", (0.03, 0.45, 2.54), (0.0, 1.10, 4.65), glass_mat, bevel=0.003)

    # Horizontal divider z = 0 (separates North & South departments)
    # West solid segment x: -5.96 .. -3.75 (len 2.21, center -4.855)
    add_box("InnerWE_West", (2.21, 2.18, 0.20), (-4.855, 1.09, 0.0), concrete_wall, bevel=0.015)
    # West doorway gap x: -3.75 .. -1.95 (width 1.80, center -2.85)
    add_portal_frame("Portal_West", -2.85, 0.0, 1.80, is_z_axis=False)
    # Center glazed concrete partition x: -1.95 .. +1.75 (len 3.70, center -0.10)
    add_box("InnerWE_MidBase", (3.70, 0.72, 0.20), (-0.10, 0.36, 0.0), concrete_wall, bevel=0.014)
    add_box("InnerWE_MidGlass", (3.62, 1.40, 0.03), (-0.10, 1.42, 0.0), glass_mat, bevel=0.003)
    add_box("InnerWE_MidRail", (3.70, 0.05, 0.08), (-0.10, 2.14, 0.0), dark_steel, bevel=0.004)
    # East doorway gap x: +1.75 .. +3.55 (width 1.80, center +2.65)
    add_portal_frame("Portal_East", 2.65, 0.0, 1.80, is_z_axis=False)
    # East front plinth x: +3.55 .. +5.95 (len 2.40, center +4.75)
    add_box("InnerWE_EastLow", (2.40, 0.88, 0.20), (4.75, 0.44, 0.0), concrete_wall, bevel=0.014)
    add_box("InnerWE_EastGlass", (2.34, 0.45, 0.03), (4.75, 1.10, 0.0), glass_mat, bevel=0.003)

    # 4. DEPT 1 (NW: R&D / OSS) - Cantilever stairs, prototype bench, planter
    for i in range(6):
        step_z = -0.80 - i * 0.36
        step_y = 0.12 + i * 0.23
        add_box(f"StairStep_{i}", (0.70, 0.14, 0.32), (-5.58, step_y, step_z), concrete_floor, bevel=0.012)
    add_box("StairLanding", (0.70, 0.14, 0.72), (-5.58, 0.12 + 6 * 0.23, -3.02), concrete_floor, bevel=0.014)

    # Prototype hardware bench in NW corner (-4.85, -4.35)
    add_box("ProtoBench", (0.94, 0.76, 1.14), (-4.85, 0.38, -4.35), desk_top, bevel=0.014)
    add_box("ProtoPrinterFrame", (0.44, 0.48, 0.42), (-4.85, 1.00, -4.45), dark_steel, bevel=0.01)
    add_box("ProtoAmberPrint", (0.20, 0.18, 0.20), (-4.85, 0.88, -4.45), amber_led, bevel=0.01)

    # 5. DEPT 2 (NE: CONTENT & MEDIA LAB) - Softbox stand + Coffee bar
    # Studio softbox lighting stand at (+5.15, -4.65)
    add_cyl("SoftboxBase", 0.28, 0.04, (5.15, 0.02, -4.65), dark_steel)
    add_cyl("SoftboxPole", 0.025, 1.85, (5.15, 0.94, -4.65), steel_mat)
    add_box("SoftboxHead", (0.58, 0.44, 0.18), (5.00, 1.82, -4.48), dark_steel, bevel=0.01, rot_yup=(0.3, -0.65, 0))
    add_box("SoftboxDiffuser", (0.52, 0.38, 0.02), (4.94, 1.80, -4.41), niche_glow, bevel=0.004, rot_yup=(0.3, -0.65, 0))

    # Espresso & coffee counter (+0.78, -1.15)
    add_box("CoffeeCounter", (0.68, 0.84, 1.05), (0.78, 0.42, -1.15), concrete_wall, bevel=0.014)
    add_box("CoffeeTop", (0.70, 0.04, 1.08), (0.78, 0.86, -1.15), desk_top, bevel=0.008)
    add_box("EspressoMachine", (0.34, 0.34, 0.38), (0.76, 1.05, -1.28), silver_alu, bevel=0.01)
    add_cyl("CoffeeMug1", 0.05, 0.10, (0.82, 0.93, -0.88), pot_white)
    add_cyl("CoffeeMug2", 0.05, 0.10, (0.66, 0.93, -0.96), amber_led)

    # 6. DEPT 3 (SW: TELEGRAM BOTS FLEET) - Wall dashboard frame + Planters
    # Architectural frame on Left Wall for Bots Dashboard (x=-5.92, z=+2.85)
    add_box("BotsBoardBacking", (0.08, 1.54, 2.86), (-5.92, 1.52, 2.85), dark_steel, bevel=0.012)
    add_box("BotsBoardGlow", (0.02, 1.44, 2.74), (-5.88, 1.52, 2.85), niche_glow, bevel=0.004)

    # Front-Left White Square Planter + Spiky Agave Plant (-5.35, +5.35)
    add_box("FrontPot", (0.50, 0.38, 0.50), (-5.35, 0.19, 5.35), pot_white, bevel=0.018)
    for k in range(10):
        ang = (k / 10.0) * math.pi * 2
        tilt = 0.28 + (k % 3) * 0.12
        add_box(
            f"AgaveBlade_{k}",
            (0.04, 0.42, 0.08),
            (-5.35 + math.cos(ang) * 0.07, 0.50, 5.35 + math.sin(ang) * 0.07),
            leaf_mat,
            bevel=0.005,
            rot_yup=(math.sin(ang) * tilt, ang, math.cos(ang) * tilt),
        )

    # Planter box in SW corner near divider (-5.35, +0.92)
    add_box("PlanterBoxBots", (0.52, 0.38, 0.92), (-5.45, 0.19, 0.92), concrete_wall, bevel=0.014)
    add_box("PlanterSoilBots", (0.44, 0.04, 0.84), (-5.45, 0.37, 0.92), soil_mat, bevel=0.004)
    for b in range(12):
        bx = -5.45 + math.sin(b * 2.1) * 0.13
        bz = 0.92 + math.cos(b * 1.7) * 0.28
        by = 0.52 + (b % 3) * 0.08
        add_sphere(f"BushLeafBots_{b}", 0.10, (bx, by, bz), leaf_mat, scale_yup=(1.2, 0.7, 0.9), segments=10, rings=8)

    # 7. DEPT 4 (SE: REVENUE & INFRA OPS) - Dual server rack cluster + Freestanding glass Ops dashboard stand + Planter
    rack_x, rack_z = 0.92, 1.05
    add_box("ServerCabinet", (1.02, 2.02, 0.74), (rack_x, 1.01, rack_z), dark_steel, bevel=0.015)
    for col_dx in (-0.25, 0.25):
        for u in range(7):
            uy = 0.28 + u * 0.24
            add_box(f"ServerBlade_{col_dx}_{u}", (0.42, 0.15, 0.04), (rack_x + col_dx, uy, rack_z + 0.36), steel_mat, bevel=0.004)
            led_mat = amber_led if (u + (1 if col_dx > 0 else 0)) % 2 == 0 else green_led
            add_box(f"ServerLED_{col_dx}_{u}", (0.11, 0.025, 0.02), (rack_x + col_dx - 0.10, uy, rack_z + 0.385), led_mat, bevel=0.002)

    # Freestanding Steel & Glass Ops Dashboard Frame behind east partition (x=+4.65, z=+0.26, leaves Portal_East clear!)
    add_box("OpsBoardFootL", (0.10, 0.76, 0.28), (3.70, 0.38, 0.26), dark_steel, bevel=0.008)
    add_box("OpsBoardFootR", (0.10, 0.76, 0.28), (5.60, 0.38, 0.26), dark_steel, bevel=0.008)
    add_box("OpsBoardBacking", (2.18, 1.32, 0.08), (4.65, 1.48, 0.24), dark_steel, bevel=0.012)
    add_box("OpsBoardGlow", (2.08, 1.22, 0.02), (4.65, 1.48, 0.28), niche_glow, bevel=0.004)

    # Front-Right Minimalist Planter (+5.40, +5.40)
    add_box("OpsPlanter", (0.54, 0.42, 0.54), (5.40, 0.21, 5.40), pot_white, bevel=0.018)
    for b in range(10):
        ang = (b / 10.0) * math.pi * 2
        add_sphere(
            f"OpsLeaf_{b}",
            0.12,
            (5.40 + math.cos(ang) * 0.12, 0.56 + (b % 3) * 0.08, 5.40 + math.sin(ang) * 0.12),
            leaf_mat,
            scale_yup=(1.0, 0.75, 1.0),
            segments=10,
            rings=8,
        )

    # 8. Four Department Workstations (matching OBSTACLES 1:1)
    def build_desk(prefix, cx, cz, rot_y, with_stool=True, dual_monitor=False):
        root = bpy.data.objects.new(prefix, None)
        bpy.context.scene.collection.objects.link(root)
        root.location = b_pos(cx, 0.0, cz)
        root.rotation_euler = Euler((0.0, 0.0, rot_y), "XYZ")

        add_box(f"{prefix}_Top", (1.72, 0.045, 0.78), (0, 0.72, 0), desk_top, bevel=0.008, parent=root)
        for lx in (-0.78, 0.78):
            add_box(f"{prefix}_LegV1_{lx}", (0.04, 0.70, 0.04), (lx, 0.35, -0.32), steel_mat, bevel=0.004, parent=root)
            add_box(f"{prefix}_LegV2_{lx}", (0.04, 0.70, 0.04), (lx, 0.35, 0.32), steel_mat, bevel=0.004, parent=root)
            add_box(f"{prefix}_Foot_{lx}", (0.04, 0.035, 0.68), (lx, 0.018, 0.0), steel_mat, bevel=0.004, parent=root)

        def add_monitor(mx, mz, my_rot):
            add_box(f"{prefix}_MonBase_{mx}", (0.18, 0.015, 0.14), (mx, 0.75, mz), silver_alu, bevel=0.004, rot_yup=(0, my_rot, 0), parent=root)
            add_box(f"{prefix}_MonNeck_{mx}", (0.07, 0.22, 0.025), (mx, 0.86, mz), silver_alu, bevel=0.004, rot_yup=(0, my_rot, 0), parent=root)
            add_box(f"{prefix}_MonBody_{mx}", (0.72, 0.44, 0.035), (mx, 1.04, mz), silver_alu, bevel=0.008, rot_yup=(0, my_rot, 0), parent=root)
            offset_z = 0.018 if abs(my_rot) < 0.5 else -0.018
            add_box(f"{prefix}_MonScreen_{mx}", (0.66, 0.38, 0.01), (mx, 1.04, mz + offset_z), screen_glow, bevel=0.002, rot_yup=(0, my_rot, 0), parent=root)

        add_monitor(-0.18, -0.14, 0.0)
        if dual_monitor:
            add_monitor(0.36, -0.14, 0.0)

        add_box(f"{prefix}_Kbd", (0.34, 0.012, 0.11), (-0.08, 0.75, 0.16), silver_alu, bevel=0.003, parent=root)
        add_box(f"{prefix}_Mouse", (0.055, 0.016, 0.09), (0.18, 0.75, 0.16), silver_alu, bevel=0.006, parent=root)

        add_cyl(f"{prefix}_LampBase", 0.07, 0.02, (0.64, 0.75, -0.16), dark_steel, parent=root)
        add_cyl(f"{prefix}_LampArm1", 0.012, 0.38, (0.64, 0.94, -0.18), steel_mat, rot_yup=(0.25, 0, 0), parent=root)
        add_cyl(f"{prefix}_LampHead", 0.055, 0.10, (0.60, 1.12, -0.05), silver_alu, rot_yup=(1.1, 0, 0.3), parent=root)

        if with_stool:
            sx, sz = -0.10, 0.62
            add_cyl(f"{prefix}_StoolSeat", 0.21, 0.07, (sx, 0.48, sz), leather_dark, vertices=24, bevel=0.015, parent=root)
            add_cyl(f"{prefix}_StoolPost", 0.028, 0.42, (sx, 0.26, sz), steel_mat, parent=root)
            for s_ang in range(4):
                a = s_ang * math.pi / 2 + math.pi / 4
                add_box(f"{prefix}_StoolLeg_{s_ang}", (0.28, 0.025, 0.03), (sx + math.cos(a) * 0.10, 0.03, sz + math.sin(a) * 0.10), steel_mat, rot_yup=(0, -a, 0), bevel=0.004, parent=root)

    build_desk("Desk_RnD", -2.65, -2.65, 0.0, with_stool=True, dual_monitor=True)
    build_desk("Desk_Content", 2.95, -2.45, 0.0, with_stool=True, dual_monitor=True)
    build_desk("Desk_Bots", -2.85, 2.75, 0.0, with_stool=True, dual_monitor=True)
    build_desk("Desk_Ops", 2.95, 3.15, 0.0, with_stool=True, dual_monitor=True)

    out_path = os.path.join(OUT_DIR, "swiss_office_room.glb")
    bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB", export_apply=True, export_materials="EXPORT")
    print(f"Exported {out_path}")


def build_agent_model(filename, shirt_rgb, hair_rgb, skin_rgb, is_female=False, seated=False, has_tablet=False):
    clear_scene()

    shirt_mat = make_mat("Shirt", shirt_rgb, roughness=0.72)
    pants_mat = make_mat("Pants", (0.14, 0.14, 0.15), roughness=0.78)
    skin_mat = make_mat("Skin", skin_rgb, roughness=0.58)
    hair_mat = make_mat("Hair", hair_rgb, roughness=0.75)
    shoe_mat = make_mat("Shoe", (0.09, 0.09, 0.10), roughness=0.55)
    tablet_mat = make_mat("Tablet", (0.96, 0.74, 0.34), roughness=0.25, emission=(0.96, 0.68, 0.24), emission_strength=1.2)

    root = bpy.data.objects.new("AgentRoot", None)
    bpy.context.scene.collection.objects.link(root)

    hips_y = 0.56 if seated else 0.78
    hips = bpy.data.objects.new("Hips", None)
    bpy.context.scene.collection.objects.link(hips)
    hips.location = b_pos(0, hips_y, 0)
    hips.parent = root

    add_box("Pelvis", (0.26 if is_female else 0.28, 0.12, 0.17), (0, 0, 0), pants_mat, bevel=0.04, parent=hips)
    torso_w = 0.27 if is_female else 0.32
    torso_d = 0.16 if is_female else 0.19
    add_box("Torso", (torso_w, 0.44, torso_d), (0, 0.28, 0), shirt_mat, bevel=0.055, parent=hips)

    head_pivot = bpy.data.objects.new("Head", None)
    bpy.context.scene.collection.objects.link(head_pivot)
    head_pivot.location = b_pos(0, 0.54, 0)
    head_pivot.parent = hips

    add_cyl("Neck", 0.045, 0.08, (0, 0.03, 0), skin_mat, parent=head_pivot)
    add_sphere("Skull", 0.115, (0, 0.16, 0), skin_mat, scale_yup=(0.92, 1.08, 0.96), parent=head_pivot)

    if is_female:
        add_sphere("HairCap", 0.123, (0, 0.185, -0.015), hair_mat, scale_yup=(0.98, 1.06, 1.02), parent=head_pivot)
        add_box("HairBack", (0.22, 0.24, 0.11), (0, 0.07, -0.075), hair_mat, bevel=0.045, parent=head_pivot)
    else:
        add_sphere("HairTop", 0.12, (0, 0.20, -0.01), hair_mat, scale_yup=(0.95, 0.85, 0.98), parent=head_pivot)

    # Note: Agent faces +Z in Three.js! So arms reaching forward use -rot_x in Three.js -> Euler((-rot_x, 0, rot_z)) in Blender
    def make_arm(side_name, sx, rot_x_three=0.0, rot_z_three=0.0, hold_tablet=False):
        piv = bpy.data.objects.new(side_name, None)
        bpy.context.scene.collection.objects.link(piv)
        piv.location = b_pos(sx, 0.45, 0)
        piv.rotation_euler = Euler((rot_x_three, -rot_z_three, 0), "XYZ")
        piv.parent = hips
        add_cyl(f"{side_name}_Upper", 0.048, 0.24, (0, -0.11, 0), shirt_mat, parent=piv, bevel=0.02)
        add_cyl(f"{side_name}_Fore", 0.042, 0.22, (0, -0.31, 0.03), shirt_mat, rot_yup=(0.25, 0, 0), parent=piv, bevel=0.018)
        add_sphere(f"{side_name}_Hand", 0.042, (0, -0.43, 0.06), skin_mat, parent=piv)
        if hold_tablet:
            add_box("TabletProp", (0.20, 0.018, 0.26), (-0.08, -0.40, 0.16), tablet_mat, bevel=0.005, rot_yup=(0.45, 0, 0), parent=piv)

    shoulder_x = 0.18 if is_female else 0.21
    if seated:
        make_arm("LeftArm", -shoulder_x, rot_x_three=-0.95, rot_z_three=0.08)
        make_arm("RightArm", shoulder_x, rot_x_three=-0.95, rot_z_three=-0.08)
    elif has_tablet:
        make_arm("LeftArm", -shoulder_x, rot_x_three=-0.65, rot_z_three=0.12)
        make_arm("RightArm", shoulder_x, rot_x_three=-0.75, rot_z_three=-0.12, hold_tablet=True)
    else:
        make_arm("LeftArm", -shoulder_x, rot_x_three=-0.15, rot_z_three=0.08)
        make_arm("RightArm", shoulder_x, rot_x_three=-0.42, rot_z_three=-0.10)

    def make_leg(side_name, lx):
        piv = bpy.data.objects.new(side_name, None)
        bpy.context.scene.collection.objects.link(piv)
        piv.location = b_pos(lx, -0.02, 0)
        piv.parent = hips
        if seated:
            add_cyl(f"{side_name}_Thigh", 0.062, 0.38, (0, -0.02, 0.18), pants_mat, rot_yup=(math.pi / 2, 0, 0), parent=piv, bevel=0.02)
            add_cyl(f"{side_name}_Shin", 0.052, 0.42, (0, -0.22, 0.36), pants_mat, parent=piv, bevel=0.018)
            add_box(f"{side_name}_Shoe", (0.10, 0.065, 0.19), (0, -0.45, 0.41), shoe_mat, bevel=0.02, parent=piv)
        else:
            add_cyl(f"{side_name}_Thigh", 0.062, 0.38, (0, -0.19, 0), pants_mat, parent=piv, bevel=0.02)
            add_cyl(f"{side_name}_Shin", 0.050, 0.38, (0, -0.54, 0), pants_mat, parent=piv, bevel=0.018)
            add_box(f"{side_name}_Shoe", (0.10, 0.065, 0.20), (0, -0.73, 0.045), shoe_mat, bevel=0.02, parent=piv)

    hip_x = 0.075 if is_female else 0.085
    make_leg("LeftLeg", -hip_x)
    make_leg("RightLeg", hip_x)

    out_path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(filepath=out_path, export_format="GLB", export_apply=False, export_materials="EXPORT")
    print(f"Exported {out_path}")


if __name__ == "__main__":
    build_office_room()
    build_agent_model("agent_analyst.glb", shirt_rgb=(0.91, 0.90, 0.87), hair_rgb=(0.14, 0.12, 0.10), skin_rgb=(0.86, 0.72, 0.61), is_female=False, seated=False)
    build_agent_model("agent_runner.glb", shirt_rgb=(0.88, 0.87, 0.84), hair_rgb=(0.12, 0.11, 0.10), skin_rgb=(0.76, 0.60, 0.49), is_female=False, seated=False, has_tablet=True)
    build_agent_model("agent_architect.glb", shirt_rgb=(0.93, 0.92, 0.89), hair_rgb=(0.10, 0.09, 0.09), skin_rgb=(0.85, 0.71, 0.60), is_female=True, seated=False)
    build_agent_model("agent_synth.glb", shirt_rgb=(0.83, 0.82, 0.79), hair_rgb=(0.16, 0.14, 0.12), skin_rgb=(0.82, 0.68, 0.57), is_female=False, seated=False)
    build_agent_model("agent_release.glb", shirt_rgb=(0.24, 0.25, 0.27), hair_rgb=(0.22, 0.16, 0.11), skin_rgb=(0.88, 0.74, 0.63), is_female=False, seated=False)
    build_agent_model("agent_bots.glb", shirt_rgb=(0.92, 0.86, 0.72), hair_rgb=(0.11, 0.10, 0.10), skin_rgb=(0.84, 0.70, 0.59), is_female=True, seated=False, has_tablet=True)
    build_agent_model("agent_media.glb", shirt_rgb=(0.78, 0.82, 0.85), hair_rgb=(0.18, 0.13, 0.10), skin_rgb=(0.86, 0.72, 0.61), is_female=True, seated=False)
    build_agent_model("agent_infra.glb", shirt_rgb=(0.30, 0.32, 0.34), hair_rgb=(0.10, 0.10, 0.10), skin_rgb=(0.79, 0.64, 0.52), is_female=False, seated=False, has_tablet=True)
