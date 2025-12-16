import os
import uuid
import zlib
from typing import Tuple


def generate_custom_uuid_v1() -> str:
    node = uuid.getnode()
    clock_seq = uuid.uuid1().clock_seq
    custom_uuid = uuid.uuid1(node=node, clock_seq=clock_seq)
    return str(custom_uuid)


def crc32_and_size(path: str) -> Tuple[bytes, int, int]:
    with open(path, "rb") as f:
        data = f.read()
    crc = zlib.crc32(data) & 0xFFFFFFFF
    size = len(data)
    return data, crc, size


def list_images_in_dir(directory: str):
    supported = (".jpg", ".jpeg", ".png", ".webp")
    files = []
    if os.path.isdir(directory):
        for name in os.listdir(directory):
            path = os.path.join(directory, name)
            if os.path.isfile(path) and name.lower().endswith(supported):
                files.append(path)
    return files


def list_downloaded_stems(directory: str):
    supported = (".jpg", ".jpeg", ".png", ".webp")
    stems = set()
    if os.path.isdir(directory):
        for name in os.listdir(directory):
            path = os.path.join(directory, name)
            if os.path.isfile(path) and name.lower().endswith(supported):
                stem, _ = os.path.splitext(name)
                stems.add(stem)
    return stems


def chunk_list(items: list, chunk_size: int):
    for i in range(0, len(items), chunk_size):
        yield items[i:i + chunk_size]


