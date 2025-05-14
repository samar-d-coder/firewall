import tkinter as tk
import sys
import os
from gui import FirewallGUI

def check_root():
    """Check if the script is running with root privileges."""
    if os.geteuid() != 0:
        print("This application requires root privileges to manage the firewall.")
        print("Please run the application with sudo.")
        sys.exit(1)

def main():
    # Check for root privileges
    check_root()

    # Create the main window
    root = tk.Tk()
    app = FirewallGUI(root)
    
    # Start the main event loop
    root.mainloop()

if __name__ == "__main__":
    main() 