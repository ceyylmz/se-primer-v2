"""
model/ klasörünü Hugging Face'e yükler ve uygulamayı oluşan commit'e sabitler.
    hf auth login
    python yayinla.py --repo kullanici/se-primer-uyum
Geri alma:
    python yayinla.py --geri-al
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

from huggingface_hub import HfApi

YAYIN = Path("src/uyum/yayin.json")


def yaz(y: dict) -> None:
    YAYIN.write_text(json.dumps(y, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")
    print("Aktif sürüm:", json.dumps(y["aktif"]))
    print("Uygulamaya geçmesi için src/uyum/yayin.json dosyasını commit edip uygulamayı yeniden yayınlayın.")


def main():
    a = argparse.ArgumentParser()
    a.add_argument("--repo")
    a.add_argument("--geri-al", action="store_true")
    a = a.parse_args()
    y = json.loads(YAYIN.read_text(encoding="utf-8"))
    if a.geri_al:
        if not y["onceki"]:
            sys.exit("Geri dönülecek önceki sürüm yok.")
        y.update(aktif=y["onceki"], onceki=y["aktif"], aday=None, mod="tam", kanarya_yuzde=0)
        return yaz(y)
    if not a.repo or "/" not in a.repo:
        sys.exit("--repo kullanici/repo-adi gerekli")
    if subprocess.run([sys.executable, "tests/parite.py"]).returncode:
        sys.exit("DURDU: parite testi geçmedi, yayınlanmadı.")
    config = json.loads(Path("model/config.json").read_text(encoding="utf-8"))
    surum = config["surum"]
    if y["aktif"]["commit"] and y["aktif"]["surum"] == surum:
        sys.exit(f"DURDU: v{surum} zaten yayında. Yeni model için train.py --surum ile sürümü artırın.")
    api = HfApi()
    api.create_repo(a.repo, repo_type="model", private=False, exist_ok=True)
    c = api.upload_folder(repo_id=a.repo, folder_path="model", allow_patterns=["model.onnx", "config.json", "README.md"], commit_message=f"v{surum}")
    api.create_tag(a.repo, tag=f"v{surum}", revision=c.oid, exist_ok=True)
    y.update(onceki=y["aktif"] if y["aktif"]["commit"] else None, aktif={"surum": surum, "repo": a.repo, "commit": c.oid}, aday=None, mod="tam", kanarya_yuzde=0)
    yaz(y)
    print(f"Model: https://huggingface.co/{a.repo}/tree/{c.oid}")


if __name__ == "__main__":
    main()
