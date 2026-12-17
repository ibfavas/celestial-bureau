"""Blender background build, in metres. Local Z is up, pivot at the polar axle."""
from pathlib import Path
from math import cos, sin, pi, tau
import bpy as b, bmesh
from mathutils import Matrix, Vector

library = Path.home()/'Blender/Assets/Celestial-Bureau'
source = Path.cwd()/'art/Bureau-Transit.blend'
glb = Path.cwd()/'public/world/transit.glb'
if source.exists() or glb.exists():
    raise FileExistsError('Choose a new revision to preserve the existing model')
b.ops.wm.read_factory_settings(use_empty=True)
with b.data.libraries.load(str(library/'Celestial-Bureau-Materials.blend')) as (_, data):
    data.materials=['CB Patinated Copper']
mesh=b.data.meshes.new('Graduated transit')
obj=b.data.objects.new('Transit',mesh)
b.context.collection.objects.link(obj)
mesh.materials.append(data.materials[0])
for name,color in [('Burnished rims',(.59,.32,.12,1)),('Darkened joints',(.085,.041,.018,1)),('Jade bead',(.1,.245,.22,1))]:
    mat=b.data.materials.new(name)
    mat.use_nodes=True
    node=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    node.inputs['Base Color'].default_value=color
    node.inputs['Metallic'].default_value=.62
    node.inputs['Roughness'].default_value=.36
    mesh.materials.append(mat)
bm=bmesh.new()
def finish(result,slot,smooth=False):
    for v in result['verts']:
        for f in v.link_faces:
            f.material_index=slot
            f.smooth=smooth and len(f.verts)==4
def turn(axis,angle):return Matrix.Rotation(angle,4,axis)
def spindle(frame,z,r,depth,slot,top=None):
    finish(bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=24,radius1=r,radius2=top or r,depth=depth,matrix=frame@Matrix.Translation((0,0,z))),slot,True)
def band(frame,r,w,t,slot,marks):
    rows=[]
    for i in range(72):
        angle=tau*i/72
        rows.append([bm.verts.new(frame@Vector(((r+a)*cos(angle),(r+a)*sin(angle),z))) for a,z in [(-t/2,-w/2),(t/2,-w/2),(t/2,w/2),(-t/2,w/2)]])
    for i,row in enumerate(rows):
        for j in range(4):
            k=(j+1)%4
            f=bm.faces.new((rows[i-1][j],row[j],row[k],rows[i-1][k]))
            f.smooth=j%2==1
            f.material_index=slot if f.smooth else 1
    for i in range(marks):
        length=w*(.92 if i%6==0 else .46)
        frame_i=frame@turn('Z',tau*i/marks)@Matrix.Translation((r+t*.5,0,(w-length)/2))
        finish(bmesh.ops.create_cube(bm,size=1,matrix=frame_i@Matrix.Diagonal((.006,.011,length,1))),1)
# Nested equator and meridians, twin collars at each pivot.
axis=Matrix.Identity(4)
band(axis,.893,.104,.043,0,144)
band(turn('X',pi/2),.841,.075,.032,2,96)
band(turn('Y',pi/2),.785,.068,.028,0,0)
band(turn('X',.41),.706,.041,.023,1,0)
spindle(axis,0,.027,2.41,2)
for s in [-1,1]:
    for z,r,w,mat in [(.8,.071,.14,0),(.87,.08,.024,1),(1.07,.049,.22,1),(1.2,.082,.07,0),(1.245,.053,.027,1)]:
        spindle(axis,s*z,r,w,mat)
    sight=turn('Y',s*pi/2)
    spindle(sight,.465,.044,.7,0,.071)
    for z in [.15,.21,.62,.73,.82]:spindle(sight,z,.079,.026,1)
    spindle(sight,.857,.082,.045,2)
    spindle(sight,.885,.06,.013,3)
    # Perforated bearing plates are mounted around the viewing tube.
    band(turn('Y',pi/2)@Matrix.Translation((0,0,s*.833)),.135,.046,.033,1,0)
    for k in range(4):
        finish(bmesh.ops.create_cube(bm,size=1,matrix=turn('X',k*pi/2)@Matrix.Translation((s*.833,0,.098))@Matrix.Diagonal((.04,.027,.077,1))),0)
finish(bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=12,radius=.184),3,True)
band(axis,.184,.037,.012,1,0)
bm.to_mesh(mesh)
bm.free()
b.context.view_layer.objects.active=obj
obj.select_set(True)
obj.asset_mark()
obj.asset_data.catalog_id='6f99b38f-75b1-4e93-b242-f676af0731cb'
obj.asset_data.description='Equatorial transit with graduated meridians and sight. Pivot at centre of polar axle.'
b.ops.object.mode_set(mode='EDIT')
b.ops.mesh.select_all(action='SELECT')
b.ops.uv.cube_project(cube_size=.5,scale_to_bounds=False)
b.ops.object.mode_set(mode='OBJECT')
b.ops.wm.save_as_mainfile(filepath=str(source),compress=True)
b.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',use_selection=True,export_materials='PLACEHOLDER',export_yup=True)
print('Transit',len(mesh.polygons),'faces,',glb.stat().st_size,'bytes')
