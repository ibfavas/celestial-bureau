import os

def chrome_args():
    if os.getenv('BUREAU_GPU')=='intel':
        return ['--use-angle=gl','--enable-gpu','--ignore-gpu-blocklist','--disable-dev-shm-usage']
    return ['--enable-unsafe-swiftshader','--disable-dev-shm-usage']
