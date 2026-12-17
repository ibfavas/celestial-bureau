"""blender -b --factory-startup --python-exit-code 1 --python scripts/finish_instruments.py
Apply the web finish to disposable copies of the two full precision sources.
"""
import bpy, bmesh, math, json, struct
from pathlib import Path
root=Path.cwd()
for name,slots in [('Equatorial',3),('Transit',4)]:
    bpy.ops.wm.open_mainfile(filepath=str(root/f'art/Bureau-{name}.blend'), load_ui=False)
    model=next(obj for obj in bpy.context.scene.objects if obj.type=='MESH')
    bpy.context.view_layer.objects.active=model
    bpy.ops.object.select_all(action='DESELECT')
    model.select_set(True)
    # Chamfer the two outer lips on the widest cylindrical sockets. Preserve
    # the scale ticks and the precise contact of each ring with its pivot.
    bm=bmesh.new()
    bm.from_mesh(model.data)
    lips=[]
    for face in bm.faces:
        if len(face.verts)<22 or abs(face.normal.z)<.998 or face.normal.z<0:continue
        radius=(face.verts[0].co-face.calc_center_median()).length
        if radius>.036:lips.extend(face.edges)
    if lips:
        bmesh.ops.bevel(bm,geom=lips,offset=.0014 if name=='Equatorial' else .002,segments=1,clamp_overlap=True)
    bm.to_mesh(model.data)
    bm.free()
    out=root/'public/world'/f'{name.lower()}.glb'
    tmp=root/'art'/f'{name}.web.glb'
    bpy.ops.export_scene.gltf(filepath=str(tmp),export_format='GLB',use_selection=True,
        export_materials='PLACEHOLDER',export_yup=True,export_meshopt_compression_enable=True)
    raw=tmp.read_bytes()
    doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
    assert 'EXT_meshopt_compression' in doc['extensionsUsed']
    parts=doc['meshes'][0]['primitives']
    assert len(parts)==slots and all('TEXCOORD_0' in p['attributes'] for p in parts)
    print('WEB',name,len(lips),'lip edges,',len(raw),'bytes,',sum(doc['accessors'][p['indices']]['count']//3 for p in parts),'tris')
    tmp.replace(out)
