# Lyrics, made by Joriel Fairbanks. MIT License, see LICENSE.
# writes model.bin and ears.bin, which the listeners need outside a browser, next to this file
import base64, os
HERE = os.path.dirname(os.path.abspath(__file__))
for name, source in (("model.bin", "sync-model.js"), ("ears.bin", "ears-model.js")):
    text = open(os.path.join(HERE, "..", "web", "listen", source), "rb").read()
    data = base64.b64decode(text.split(b'"]="', 1)[1].rsplit(b'";', 1)[0])
    open(os.path.join(HERE, name), "wb").write(data)
    print(name, len(data), "bytes")
