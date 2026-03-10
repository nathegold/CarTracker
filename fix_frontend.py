import os
import glob

replacements = {
    'due??o': 'due?o',
    'Due??o': 'Due?o',
    'Mec??nico': 'Mec?nico',
    'Veh?culo': 'Veh?culo',
    'veh?culo': 'veh?culo',
    'reg?stre': 'reg?stre',
    'pesta??a': 'pesta?a',
    'Descripci??n': 'Descripci?n',
    'Suspensi??n': 'Suspensi?n',
    'El??ctrico': 'El?ctrico',
    'Latoner?a': 'Latoner?a',
    '????': '??',
    '????': '??'
}

for root, dirs, files in os.walk('frontend/src'):
    for file in files:
        if file.endswith('.jsx'):
            file_path = os.path.join(root, file)
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            changed = False
            for bad, good in replacements.items():
                if bad in content:
                    content = content.replace(bad, good)
                    changed = True
            
            if changed:
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(content)
                print(f"Fixed {file_path}")
