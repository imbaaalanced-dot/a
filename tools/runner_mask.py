"""Provisional matte for the dark runner source. Requires manual review."""
import cv2
import numpy as np


def runner_mask(rgb):
    """Keep connected foreground that differs from the top/bottom background.

    This is tuned to the supplied runner sheets, and retains dark opaque ground
    shadows. It is an intermediate production mask, not a visual approval.
    """
    image = np.asarray(rgb)
    height, width = image.shape[:2]
    margin = min(20, height)
    edges = np.concatenate((image[:margin].reshape(-1, 3), image[-margin:].reshape(-1, 3)))
    background = np.median(edges, axis=0)
    distance = np.linalg.norm(image.astype(np.float32) - background, axis=2)
    mask = (distance > 12).astype(np.uint8) * 255
    mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)), iterations=2)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    count, labels, stats, _ = cv2.connectedComponentsWithStats(mask)
    keep = np.zeros(count, dtype=np.uint8)
    keep[1:] = (stats[1:, cv2.CC_STAT_AREA] > 100).astype(np.uint8) * 255
    return keep[labels]
