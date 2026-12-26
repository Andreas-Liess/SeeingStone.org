"""Our own typeface in the one format the scene can read. Usage: python3 letters.py WORKFOLDER"""
import sys, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
for w, n in ((500, 'med'), (700, 'bold')):
    t = instantiateVariableFont(TTFont(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../web/src/assets/fonts/google-sans-flex-latin-opsz-normal.woff2')), dict(wght=w, opsz=48)); t.flavor = None; t.save(f'{sys.argv[1]}/gsf-{n}.ttf')
