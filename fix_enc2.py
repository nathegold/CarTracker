
import os
import re

def fix_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception as e:
        print('Error reading', filepath, e)
        return
        
    original = content
    
    # Let's use regex that targets anything between Mec and nicos precisely.
    content = re.sub(r'Mec[^a-z]*nicos', 'Mecánicos', content)
    content = re.sub(r'Mec[^a-z]*nico', 'Mecánico', content)
    content = re.sub(r'due[^a-z]*o', 'dueño', content)
    content = re.sub(r'Due[^a-z]*o', 'Dueño', content)
    content = re.sub(r'Due[^a-z]*os', 'Dueños', content)
    content = re.sub(r'Ses[^a-z]*n', 'Sesión', content)
    content = re.sub(r'veh[^a-z]*culo', 'vehículo', content)
    content = re.sub(r'Veh[^a-z]*culo', 'Vehículo', content)
    content = re.sub(r'Veh[^a-z]*culos', 'Vehículos', content)
    content = re.sub(r'informaci[^a-z]*n', 'información', content)
    content = re.sub(r'Informaci[^a-z]*n', 'Información', content)
    content = re.sub(r'descripci[^a-z]*n', 'descripción', content)
    content = re.sub(r'Descripci[^a-z]*n', 'Descripción', content)
    content = re.sub(r'gesti[^a-z]*n', 'gestión', content)
    content = re.sub(r'Gesti[^a-z]*n', 'Gestión', content)
    content = re.sub(r'configuraci[^a-z]*n', 'configuración', content)
    content = re.sub(r'Configuraci[^a-z]*n', 'Configuración', content)
    content = re.sub(r'dise[^a-z]*o', 'diseño', content)
    content = re.sub(r'Dise[^a-z]*o', 'Diseño', content)
    content = content.replace('', '')

    if original != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print('Fixed:', filepath)

for root, dirs, files in os.walk('frontend/src'):
    for file in files:
        if file.endswith('.jsx') or file.endswith('.js'):
            fix_file(os.path.join(root, file))

