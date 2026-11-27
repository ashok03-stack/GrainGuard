import pathlib, sys
root = pathlib.Path(r'C:\Users\as\OneDrive\Desktop\AI crop\ai-service')
raw = root / 'datasets' / 'raw'
processed = root / 'datasets' / 'processed'
exts = {'.jpg', '.jpeg', '.png', '.bmp', '.webp'}
def count_imgs(p):
    return sum(1 for f in p.rglob('*') if f.is_file() and f.suffix.lower() in exts)
print('Raw healthy:', count_imgs(raw/'healthy'))
print('Raw spoiled:', count_imgs(raw/'spoiled'))
print('Processed train healthy:', count_imgs(processed/'train'/'healthy'))
print('Processed train spoiled:', count_imgs(processed/'train'/'spoiled'))
print('Processed val healthy:', count_imgs(processed/'validation'/'healthy'))
print('Processed val spoiled:', count_imgs(processed/'validation'/'spoiled'))
print('Processed test healthy:', count_imgs(processed/'test'/'healthy'))
print('Processed test spoiled:', count_imgs(processed/'test'/'spoiled'))
