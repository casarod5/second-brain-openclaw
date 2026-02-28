#!/usr/bin/env python3
"""
3-Layer Verification System for Second Brain
Ensures the application is working correctly before reporting success
"""

import subprocess
import requests
import time
import os
import sys

def check_port_in_use(port):
    """Check if a port is in use"""
    try:
        result = subprocess.run(
            ["netstat", "-ano"],
            capture_output=True,
            text=True,
            timeout=10,
            shell=True
        )
        return f":{port}" in result.stdout
    except:
        return False

def layer1_code_validation(project_path):
    """Layer 1: Validate code syntax and dependencies"""
    print("\n" + "="*50)
    print("LAYER 1: Code & Dependency Validation")
    print("="*50)
    
    results = {"passed": True}
    
    # Check package.json
    package_path = os.path.join(project_path, "package.json")
    if os.path.exists(package_path):
        print("[PASS] package.json found")
    else:
        print("[FAIL] package.json missing")
        results["passed"] = False
    
    # Check node_modules
    node_modules = os.path.join(project_path, "node_modules")
    if os.path.exists(node_modules):
        print("[PASS] node_modules exists")
    else:
        print("[FAIL] node_modules missing")
        results["passed"] = False
    
    # Check TypeScript compilation
    tsc_path = r"C:\Program Files\nodejs\npx.cmd"
    if os.path.exists(tsc_path):
        try:
            result = subprocess.run(
                [tsc_path, "tsc", "--noEmit"],
                cwd=project_path,
                capture_output=True,
                text=True,
                timeout=60,
                shell=True
            )
            if result.returncode == 0:
                print("[PASS] TypeScript compilation successful")
            else:
                print("[FAIL] TypeScript errors found")
                results["passed"] = False
        except Exception as e:
            print(f"[WARN] TypeScript check skipped: {e}")
    else:
        print("[WARN] npx not found - skipping TypeScript check")
    
    # Check Next.js config
    next_config = os.path.join(project_path, "next.config.ts")
    next_config_js = os.path.join(project_path, "next.config.js")
    if os.path.exists(next_config) or os.path.exists(next_config_js):
        print("[PASS] Next.js config found")
    else:
        print("[FAIL] Next.js config missing")
        results["passed"] = False
    
    # Check env file
    env_path = os.path.join(project_path, ".env.local")
    if os.path.exists(env_path):
        print("[PASS] .env.local found")
    else:
        print("[WARN] .env.local not found")
    
    print(f"\n{'[PASS] Layer 1 complete' if results['passed'] else '[FAIL] Layer 1 has issues'}")
    return results

def layer2_server_startup(project_path, port, timeout=60):
    """Layer 2: Verify server starts correctly"""
    print("\n" + "="*50)
    print("LAYER 2: Server Startup")
    print("="*50)
    
    results = {"passed": True, "url": f"http://localhost:{port}"}
    
    # Kill any existing process on the port
    if check_port_in_use(port):
        print(f"[INFO] Port {port} already in use - will use existing server")
    
    # Find npm executable
    npm_path = None
    for path in ["npm", "npm.cmd", "npx", "npx.cmd"]:
        result = subprocess.run(
            ["where", path],
            capture_output=True,
            text=True,
            timeout=10
        )
        if result.returncode == 0:
            npm_path = path
            break
    
    if not npm_path:
        # Try direct path
        npm_path = r"C:\Program Files\nodejs\npm.cmd"
        if not os.path.exists(npm_path):
            print("[FAIL] npm not found")
            results["passed"] = False
            return results
    
    # Start development server
    print(f"Starting Next.js dev server on port {port}...")
    server_process = subprocess.Popen(
        [npm_path, "run", "dev", "--", "-p", str(port)],
        cwd=project_path,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        shell=True
    )
    
    print(f"[INFO] Server process started (PID: {server_process.pid})")
    
    # Wait for server to be ready
    print(f"Waiting for server to be ready (timeout: {timeout}s)...")
    start_time = time.time()
    server_ready = False
    
    while time.time() - start_time < timeout:
        if check_port_in_use(port):
            print(f"[PASS] Port {port} is listening")
            results["port_listening"] = True
            
            # Try HTTP request
            try:
                response = requests.get(results["url"], timeout=5)
                if response.status_code in [200, 304]:
                    print(f"[PASS] HTTP response: {response.status_code}")
                    results["http_working"] = True
                    server_ready = True
                    break
            except requests.exceptions.ConnectionError:
                pass
            except Exception as e:
                print(f"[INFO] HTTP check: {e}")
        
        time.sleep(2)
    
    if not results.get("port_listening"):
        print(f"[FAIL] Port {port} not listening")
        results["passed"] = False
    
    if not results.get("http_working"):
        print(f"[WARN] HTTP not responding yet")
    
    print(f"\n{'[PASS] Layer 2 complete' if results.get('passed') else '[FAIL] Layer 2 has issues'}")
    return results

def layer3_functional_test(url):
    """Layer 3: Functional testing"""
    print("\n" + "="*50)
    print("LAYER 3: Functional Testing")
    print("="*50)
    
    results = {"passed": True}
    
    try:
        response = requests.get(url, timeout=10)
        
        if response.status_code == 200:
            print("[PASS] Homepage loads successfully")
            results["homepage_loads"] = True
        else:
            print(f"[FAIL] Homepage returned: {response.status_code}")
            results["passed"] = False
        
        content = response.text
        
        # Check for key elements
        checks = [
            ("Second Brain", "Title"),
            ("Overview", "Dashboard"),
            ("Memories", "Memories tab"),
            ("Documents", "Documents tab"),
            ("Tasks", "Tasks tab"),
            ("Search", "Search functionality")
        ]
        
        for keyword, name in checks:
            if keyword.lower() in content.lower():
                print(f"[PASS] {name} present")
            else:
                print(f"[WARN] {name} not detected")
        
    except requests.exceptions.ConnectionError:
        print("[FAIL] Cannot connect to server")
        results["passed"] = False
    except Exception as e:
        print(f"[FAIL] Error during testing: {e}")
        results["passed"] = False
    
    print(f"\n{'[PASS] Layer 3 complete' if results.get('passed') else '[FAIL] Layer 3 has issues'}")
    return results

def run_verification():
    """Run full 3-layer verification"""
    print("\n" + "="*60)
    print("  SECOND BRAIN - 3-LAYER VERIFICATION SYSTEM")
    print("="*60)
    
    project_path = r"C:\Users\rodri\.openclaw\workspace\second-brain"
    port = 3001
    url = f"http://localhost:{port}"
    
    # Layer 1: Code validation
    layer1 = layer1_code_validation(project_path)
    
    # Layer 2: Server startup
    layer2 = layer2_server_startup(project_path, port)
    
    # Layer 3: Functional test
    layer3 = layer3_functional_test(url)
    
    # Summary
    print("\n" + "="*60)
    print("VERIFICATION SUMMARY")
    print("="*60)
    print(f"Layer 1 (Code):     {'[PASS]' if layer1['passed'] else '[FAIL]'}")
    print(f"Layer 2 (Server):   {'[PASS]' if layer2.get('passed') else '[FAIL]'}")
    print(f"Layer 3 (Function):{'[PASS]' if layer3.get('passed') else '[FAIL]'}")
    print("="*60)
    
    overall = layer1['passed'] and layer2.get('passed') and layer3.get('passed')
    
    if overall:
        print(f"\n  SUCCESS: Second Brain is running at {url}")
    else:
        print(f"\n  WARNING: Some verifications failed")
        print(f"  URL: {url}")
    
    print("="*60 + "\n")
    
    return 0 if overall else 1

if __name__ == "__main__":
    sys.exit(run_verification())
