import json
import os

apps = ["admin-dashboard", "merchant-portal", "pos-pwa", "website"]
base_dir = "/home/bonheur/boutika_platform/biashara_frontend/apps"

for app in apps:
    pkg_path = os.path.join(base_dir, app, "package.json")
    try:
        with open(pkg_path, "r") as f:
            data = json.load(f)
        
        # Update name
        if not data["name"].startswith("@biashara/"):
            data["name"] = f"@biashara/{app}"
            
        # Update scripts
        if "scripts" not in data:
            data["scripts"] = {}
        data["scripts"]["dev"] = "next dev --turbo"
        
        # Update dependencies
        if "dependencies" not in data:
            data["dependencies"] = {}
        data["dependencies"]["@biashara/ui"] = "workspace:*"
        
        # Update devDependencies
        if "devDependencies" not in data:
            data["devDependencies"] = {}
        data["devDependencies"]["@biashara/config-typescript"] = "workspace:*"
        data["devDependencies"]["@biashara/config-eslint"] = "workspace:*"
        data["devDependencies"]["@biashara/config-tailwind"] = "workspace:*"
        
        with open(pkg_path, "w") as f:
            json.dump(data, f, indent=2)
        print(f"Updated {app}")
    except Exception as e:
        print(f"Failed to update {app}: {e}")

print("Done updating packages!")
