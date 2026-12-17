"""Run with blender -b --factory-startup --python-exit-code 1 --python scripts/equatorial.py."""
import bpy as b, bmesh, math
from mathutils import Euler, Matrix, Vector
from pathlib import Path

root=Path.home()/'Blender/Assets/Celestial-Bureau'
source=Path.cwd()/'art/Bureau-Equatorial.blend'
target=Path.cwd()/'public/world/equatorial.glb'
b.ops.wm.read_factory_settings(use_empty=True)
with b.data.libraries.load(str(root/'Celestial-Bureau-Materials.blend')) as (library, data):
    data.materials=['CB Patinated Copper']
patina=data.materials[0]
assert patina and all(n.image and Path(b.path.abspath(n.image.filepath)).exists() for n in patina.node_tree.nodes if n.type=='TEX_IMAGE')
def alloy(name,color,metal):
    mat=b.data.materials.new(name)
    mat.use_nodes=True
    node=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    node.inputs['Base Color'].default_value=(*color,1)
    node.inputs['Metallic'].default_value=metal
    node.inputs['Roughness'].default_value=.38
    return mat
mats=[patina,alloy('Bright brass',(.58,.31,.09),.77),alloy('Blackened bronze',(.093,.048,.021),.58)]
mesh=b.data.meshes.new('Equatorial')
obj=b.data.objects.new('Table equatorial • Bureau',mesh)
b.context.collection.objects.link(obj)
for m in mats:mesh.materials.append(m)
bm=bmesh.new()
def tx(p,a=(0,0,0)):return Matrix.Translation(p) @ Euler(a).to_matrix().to_4x4()
def mark(vertices,mat,smooth=False):
    for v in vertices:
        for f in v.link_faces:
            f.material_index=mat
            f.smooth=smooth and len(f.verts)<=4
def rod(p,r,h,mat=1,a=(0,0,0),rt=None,n=32):
    mark(bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=n,radius1=r,radius2=r if rt is None else rt,depth=h,matrix=tx(p,a))['verts'],mat,True)
def ball(p,r,mat=1):
    mark(bmesh.ops.create_uvsphere(bm,u_segments=16,v_segments=10,radius=r,matrix=tx(p))['verts'],mat,True)
def band(center,r,width,deep,a,mat=0,graduated=False):
    frame=tx(center,a)
    rows=[]
    for i in range(80):
        phi=math.tau*i/80
        rows.append([bm.verts.new(frame @ Vector(((r+dr)*math.cos(phi),(r+dr)*math.sin(phi),dz))) for dr,dz in [(-deep/2,-width/2),(deep/2,-width/2),(deep/2,width/2),(-deep/2,width/2)]])
    for i,row in enumerate(rows):
        for j in range(4):
            k=(j+1)%4
            f=bm.faces.new((rows[i-1][j],row[j],row[k],rows[i-1][k]))
            f.smooth=j in (1,3)
            f.material_index=mat if f.smooth else 1
    if graduated:
        for i in range(120):
            length=width*(.86 if i%5==0 else .42)
            matrix=frame@Matrix.Rotation(i*math.tau/120,4,'Z')@Matrix.Translation((r+deep*.51,0,(width-length)/2))@Matrix.Diagonal((.00085,.0025,length,1))
            mark(bmesh.ops.create_cube(bm,size=1,matrix=matrix)['verts'],1)
for z,r,h,t,m in [(.014,.207,.028,.197,2),(.032,.205,.009,.205,1),(.048,.192,.025,.15,0),(.064,.16,.012,.16,1),(.082,.14,.026,.07,2),(.098,.08,.01,.08,1),(.127,.065,.055,.04,0),(.155,.055,.012,.055,1),(.165,.045,.014,.047,2)]:
    rod((0,0,z),r,h,m,rt=t,n=64)
center=(0,0,.437)
for i in (-1,1):
    rod((i*.184,0,.238),.016,.35,0,(0,i*.39,0),.01)
    ball((i*.252,0,.401),.021)
    ball((i*.115,0,.078),.025)
band(center,.271,.037,.016,(1.571,0,.12),0,True)
band(center,.244,.024,.011,(1.57,.1,1.25),1)
band(center,.291,.034,.014,(.17,-.12,0),0,True)
band(center,.214,.029,.009,(.6,.24,.62),1,True)
band(center,.194,.016,.009,(1.15,-.35,-.72),0)
rod(center,.007,.682,1,(.2,.48,0))
for i in (-1,1):
    v=Vector(center)+Euler((.2,.48,0)).to_matrix()@Vector((0,0,i*.335))
    ball(v,.021,1)
ball(center,.053,0)
band(center,.054,.009,.002,(.2,.48,0),1)
bm.to_mesh(mesh)
bm.free()
b.context.view_layer.objects.active=obj
obj.select_set(True)
obj.asset_mark()
obj.asset_data.catalog_id='6f99b38f-75b1-4e93-b242-f676af0731cb'
obj.asset_data.description='Original equatorial instrument. 0.74 m, central plinth origin. CC0 Poly Haven green_metal_rust.'
b.ops.object.mode_set(mode='EDIT')
b.ops.mesh.select_all(action='SELECT')
b.ops.uv.cube_project(cube_size=.32,scale_to_bounds=False)
b.ops.object.mode_set(mode='OBJECT')
if not source.exists():
    b.ops.wm.save_as_mainfile(filepath=str(source),compress=True)
else:
    raise FileExistsError('Preserve the original or select a versioned source path before exporting')
# Keep material slots for the runtime palette, with no embedded 2K textures.
b.ops.export_scene.gltf(filepath=str(target),export_format='GLB',use_selection=True,export_materials='PLACEHOLDER',export_yup=True)
print('BUREAU',len(mesh.polygons),target.stat().st_size,source)
