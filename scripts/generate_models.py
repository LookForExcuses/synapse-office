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

    concrete_floor = make_concrete_mat("ConcreteFloor", base_val=206)
    concrete_wall = make_concrete_mat("ConcreteWall", base_val=192)
    steel_mat = make_mat("BrushedSteel", (0.46, 0.47, 0.48), roughness=0.30, metallic=0.75)
    dark_steel = make_mat("DarkSteel", (0.15, 0.16, 0.17), roughness=0.36, metallic=0.68)
    desk_top = make_mat("DeskMatte", (0.86, 0.85, 0.83), roughness=0.45, metallic=0.04)
    silver_alu = make_mat("SilverAlu", (0.83, 0.84, 0.85), roughness=0.24, metallic=0.84)
    screen_glow = make_mat("ScreenWarm", (0.99, 0.86, 0.62), roughness=0.2, emission=(1.0, 0.78, 0.40), emission_strength=1.4)
    niche_glow = make_mat("NicheGlow", (0.99, 0.96, 0.91), roughness=0.4, emission=(1.0, 0.95, 0.86), emission_strength=0.95)
    amber_led = make_mat("AmberLED", (0.96, 0.62, 0.08), roughness=0.2, emission=(0.96, 0.62, 0.08), emission_strength=2.2)
    green_led = make_mat("GreenLED", (0.18, 0.76, 0.42), roughness=0.2, emission=(0.18, 0.76, 0.42), emission_strength=1.8)
    glass_mat = make_mat("GlassPane", (0.82, 0.88, 0.92), roughness=0.08, metallic=0.05, alpha=0.26)
    soil_mat = make_mat("Soil", (0.18, 0.15, 0.12), roughness=0.95)
    leaf_mat = make_mat("PlantLeaf", (0.20, 0.39, 0.22), roughness=0.66)
    pot_white = make_mat("WhitePot", (0.90, 0.89, 0.86), roughness=0.55)
    leather_dark = make_mat("LeatherDark", (0.16, 0.16, 0.16), roughness=0.52)

    # 1. Concrete Floor Slab (top at y=0)
    add_box("FloorSlab", (6.6, 0.36, 6.6), (0.0, -0.18, 0.0), concrete_floor, bevel=0.025)

    # 2. Left Architectural Concrete Wall (x = -3.16, running z = -3.28 .. +3.28)
    add_box("LeftWall", (0.26, 2.88, 6.56), (-3.16, 1.44, 0.0), concrete_wall, bevel=0.02)

    # 3. Back Concrete Wall (z = -3.16, running x = -3.03 .. +3.28) with RECESSED SHOWCASE NICHE
    # Left pillar (x: -3.03 .. -1.45 -> width 1.58, center -2.24)
    add_box("BackWallLeft", (1.58, 2.88, 0.26), (-2.24, 1.44, -3.16), concrete_wall, bevel=0.018)
    # Right pillar (x: +2.70 .. +3.28 -> width 0.58, center +2.99)
    add_box("BackWallRight", (0.58, 2.88, 0.26), (2.99, 1.44, -3.16), concrete_wall, bevel=0.018)
    # Bottom lintel below niche (x: -1.45 .. +2.70 -> width 4.15, center +0.625, y: 0..0.62)
    add_box("BackWallBottom", (4.15, 0.62, 0.26), (0.625, 0.31, -3.16), concrete_wall, bevel=0.015)
    # Top lintel above niche (y: 2.34..2.88)
    add_box("BackWallTop", (4.15, 0.54, 0.26), (0.625, 2.61, -3.16), concrete_wall, bevel=0.015)
    # Recessed back panel pushed backward by 0.14m
    add_box("ShowcaseBacking", (4.15, 1.74, 0.10), (0.625, 1.48, -3.26), concrete_wall, bevel=0.01)
    # Glowing cove surface inside niche
    add_box("ShowcaseGlowPanel", (4.05, 1.62, 0.02), (0.625, 1.48, -3.20), niche_glow, bevel=0.005)

    # 4. Cantilever Concrete Stairs along Left Wall (climbing from z=+1.75 up toward z=-0.05)
    for i in range(6):
        step_z = 1.75 - i * 0.34
        step_y = 0.12 + i * 0.23
        add_box(f"StairStep_{i}", (0.72, 0.14, 0.32), (-2.67, step_y, step_z), concrete_floor, bevel=0.012)
    add_box("StairLanding", (0.72, 0.14, 0.72), (-2.67, 0.12 + 6 * 0.23, -0.42), concrete_floor, bevel=0.014)

    # 5. Front-Left White Square Planter + Spiky Agave Plant
    add_box("FrontPot", (0.38, 0.34, 0.38), (-2.68, 0.17, 2.62), pot_white, bevel=0.018)
    for k in range(9):
        ang = (k / 9.0) * math.pi * 2
        tilt = 0.28 + (k % 3) * 0.12
        add_box(
            f"AgaveBlade_{k}",
            (0.035, 0.34, 0.07),
            (-2.68 + math.cos(ang) * 0.06, 0.45, 2.62 + math.sin(ang) * 0.06),
            leaf_mat,
            bevel=0.005,
            rot_yup=(math.sin(ang) * tilt, ang, math.cos(ang) * tilt),
        )

    # 6. Concrete Planter Box next to Stairs + Leafy Plant
    add_box("PlanterBox", (0.48, 0.36, 0.88), (-2.72, 0.18, -1.18), concrete_wall, bevel=0.014)
    add_box("PlanterSoil", (0.40, 0.04, 0.80), (-2.72, 0.35, -1.18), soil_mat, bevel=0.004)
    for b in range(14):
        bx = -2.72 + math.sin(b * 2.1) * 0.12
        bz = -1.18 + math.cos(b * 1.7) * 0.26
        by = 0.50 + (b % 3) * 0.08
        add_sphere(f"BushLeaf_{b}", 0.10, (bx, by, bz), leaf_mat, scale_yup=(1.2, 0.7, 0.9), segments=10, rings=8)

    # 7. Brushed Steel Glass Door Partition (angled slightly open near back-left corner)
    add_box("DoorFramePostL", (0.045, 2.18, 0.045), (-2.94, 1.09, -1.82), dark_steel, bevel=0.005)
    add_box("DoorFramePostR", (0.045, 2.18, 0.045), (-2.34, 1.09, -2.42), dark_steel, bevel=0.005)
    add_box("DoorFrameTop", (0.92, 0.045, 0.045), (-2.64, 2.18, -2.12), dark_steel, bevel=0.005, rot_yup=(0, math.pi / 4, 0))
    add_box("GlassDoorPane", (0.86, 2.12, 0.02), (-2.64, 1.08, -2.12), glass_mat, bevel=0.003, rot_yup=(0, math.pi / 4, 0))

    # 8. Detailed Server Rack in Back-Left Corner
    rack_x, rack_z = -2.02, -2.62
    add_box("ServerCabinet", (0.76, 1.98, 0.66), (rack_x, 0.99, rack_z), dark_steel, bevel=0.015)
    for u in range(7):
        uy = 0.28 + u * 0.23
        add_box(f"ServerBlade_{u}", (0.64, 0.15, 0.04), (rack_x, uy, rack_z + 0.32), steel_mat, bevel=0.004)
        led_mat = amber_led if u % 2 == 0 else green_led
        add_box(f"ServerLED_{u}", (0.14, 0.025, 0.02), (rack_x - 0.18, uy, rack_z + 0.345), led_mat, bevel=0.002)

    # 9. Two Offset Brushed-Steel Desks
    def build_desk(prefix, cx, cz, rot_y, with_stool=True, dual_monitor=False):
        root = bpy.data.objects.new(prefix, None)
        bpy.context.scene.collection.objects.link(root)
        root.location = b_pos(cx, 0.0, cz)
        root.rotation_euler = Euler((0.0, 0.0, rot_y), "XYZ")

        add_box(f"{prefix}_Top", (1.58, 0.045, 0.78), (0, 0.72, 0), desk_top, bevel=0.008, parent=root)
        for lx in (-0.72, 0.72):
            add_box(f"{prefix}_LegV1_{lx}", (0.04, 0.70, 0.04), (lx, 0.35, -0.32), steel_mat, bevel=0.004, parent=root)
            add_box(f"{prefix}_LegV2_{lx}", (0.04, 0.70, 0.04), (lx, 0.35, 0.32), steel_mat, bevel=0.004, parent=root)
            add_box(f"{prefix}_Foot_{lx}", (0.04, 0.035, 0.68), (lx, 0.018, 0.0), steel_mat, bevel=0.004, parent=root)

        def add_monitor(mx, mz, my_rot):
            add_box(f"{prefix}_MonBase_{mx}", (0.18, 0.015, 0.14), (mx, 0.75, mz), silver_alu, bevel=0.004, rot_yup=(0, my_rot, 0), parent=root)
            add_box(f"{prefix}_MonNeck_{mx}", (0.07, 0.22, 0.025), (mx, 0.86, mz), silver_alu, bevel=0.004, rot_yup=(0, my_rot, 0), parent=root)
            add_box(f"{prefix}_MonBody_{mx}", (0.72, 0.44, 0.035), (mx, 1.04, mz), silver_alu, bevel=0.008, rot_yup=(0, my_rot, 0), parent=root)
            offset_z = 0.018 if abs(my_rot) < 0.5 else -0.018
            add_box(f"{prefix}_MonScreen_{mx}", (0.66, 0.38, 0.01), (mx, 1.04, mz + offset_z), screen_glow, bevel=0.002, rot_yup=(0, my_rot, 0), parent=root)

        add_monitor(-0.08, -0.14, 0.0)
        if dual_monitor:
            add_monitor(0.18, 0.16, math.pi)

        add_box(f"{prefix}_Kbd", (0.34, 0.012, 0.11), (-0.08, 0.75, 0.16), silver_alu, bevel=0.003, parent=root)
        add_box(f"{prefix}_Mouse", (0.055, 0.016, 0.09), (0.18, 0.75, 0.16), silver_alu, bevel=0.006, parent=root)

        add_cyl(f"{prefix}_LampBase", 0.07, 0.02, (0.56, 0.75, -0.16), dark_steel, parent=root)
        add_cyl(f"{prefix}_LampArm1", 0.012, 0.38, (0.56, 0.94, -0.18), steel_mat, rot_yup=(0.25, 0, 0), parent=root)
        add_cyl(f"{prefix}_LampHead", 0.055, 0.10, (0.52, 1.12, -0.05), silver_alu, rot_yup=(1.1, 0, 0.3), parent=root)

        if with_stool:
            sx, sz = -0.10, 0.62
            add_cyl(f"{prefix}_StoolSeat", 0.21, 0.07, (sx, 0.48, sz), leather_dark, vertices=24, bevel=0.015, parent=root)
            add_cyl(f"{prefix}_StoolPost", 0.028, 0.42, (sx, 0.26, sz), steel_mat, parent=root)
            for s_ang in range(4):
                a = s_ang * math.pi / 2 + math.pi / 4
                add_box(f"{prefix}_StoolLeg_{s_ang}", (0.28, 0.025, 0.03), (sx + math.cos(a) * 0.10, 0.03, sz + math.sin(a) * 0.10), steel_mat, rot_yup=(0, -a, 0), bevel=0.004, parent=root)

    build_desk("Desk1", -0.82, 0.78, 0.0, with_stool=True, dual_monitor=False)
    build_desk("Desk2", -0.25, -0.58, 0.0, with_stool=True, dual_monitor=True)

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
    build_agent_model("agent_analyst.glb", shirt_rgb=(0.91, 0.90, 0.87), hair_rgb=(0.14, 0.12, 0.10), skin_rgb=(0.86, 0.72, 0.61), is_female=False, seated=True)
    build_agent_model("agent_runner.glb", shirt_rgb=(0.88, 0.87, 0.84), hair_rgb=(0.12, 0.11, 0.10), skin_rgb=(0.76, 0.60, 0.49), is_female=False, seated=False, has_tablet=True)
    build_agent_model("agent_architect.glb", shirt_rgb=(0.93, 0.92, 0.89), hair_rgb=(0.10, 0.09, 0.09), skin_rgb=(0.85, 0.71, 0.60), is_female=True, seated=False)
    build_agent_model("agent_synth.glb", shirt_rgb=(0.83, 0.82, 0.79), hair_rgb=(0.16, 0.14, 0.12), skin_rgb=(0.82, 0.68, 0.57), is_female=False, seated=False)
