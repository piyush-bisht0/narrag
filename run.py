import subprocess
import time
import sys
import os
import signal

def run_system():
    print("🚀 Starting Narrative Memory System...")
    
    # Start Backend
    print("📦 Starting Backend (FastAPI)...")
    backend = subprocess.Popen(
        [sys.executable, "-m", "api.main"],
        cwd=os.getcwd(),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True
    )
    
    # Start Frontend
    print("🎨 Starting Frontend (Vite)...")
    frontend = subprocess.Popen(
        ["npm", "run", "dev"],
        cwd=os.path.join(os.getcwd(), "frontend"),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        shell=True 
    )
    
    print("\n✅ System Running!")
    print("   👉 Frontend: http://localhost:5173")
    print("   👉 API Docs: http://localhost:8000/docs")
    print("\nPress Ctrl+C to stop...")
    
    try:
        while True:
            time.sleep(1)
            # Check if processes are alive
            if backend.poll() is not None:
                print("❌ Backend failed!")
                print(backend.stderr.read())
                break
            if frontend.poll() is not None:
                print("❌ Frontend failed!")
                print(frontend.stderr.read())
                break
                
    except KeyboardInterrupt:
        print("\n🛑 Shutting down...")
        backend.terminate()
        frontend.terminate()
        sys.exit(0)

if __name__ == "__main__":
    run_system()
