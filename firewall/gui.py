import tkinter as tk
from tkinter import ttk, messagebox
import threading
import time
from typing import Optional
from firewall_manager import FirewallManager

class FirewallGUI:
    def __init__(self, root: tk.Tk):
        self.root = root
        self.root.title("Parrot OS Firewall Manager")
        self.root.geometry("1200x800")
        
        self.firewall = FirewallManager()
        self.setup_gui()
        self.update_status()

    def setup_gui(self):
        # Create main notebook for tabs
        self.notebook = ttk.Notebook(self.root)
        self.notebook.pack(expand=True, fill='both', padx=5, pady=5)

        # Rules tab
        self.rules_frame = ttk.Frame(self.notebook)
        self.notebook.add(self.rules_frame, text='Rules')
        self.setup_rules_tab()

        # Logs tab
        self.logs_frame = ttk.Frame(self.notebook)
        self.notebook.add(self.logs_frame, text='Logs')
        self.setup_logs_tab()

        # Settings tab
        self.settings_frame = ttk.Frame(self.notebook)
        self.notebook.add(self.settings_frame, text='Settings')
        self.setup_settings_tab()

        # Status bar
        self.status_var = tk.StringVar()
        self.status_bar = ttk.Label(self.root, textvariable=self.status_var, relief=tk.SUNKEN)
        self.status_bar.pack(side=tk.BOTTOM, fill=tk.X)

    def setup_rules_tab(self):
        # Rules table
        columns = ('Number', 'Action', 'Source', 'Destination', 'Port', 'Protocol')
        self.rules_tree = ttk.Treeview(self.rules_frame, columns=columns, show='headings')
        
        for col in columns:
            self.rules_tree.heading(col, text=col)
            self.rules_tree.column(col, width=150)

        self.rules_tree.pack(expand=True, fill='both', padx=5, pady=5)

        # Buttons frame
        btn_frame = ttk.Frame(self.rules_frame)
        btn_frame.pack(fill='x', padx=5, pady=5)

        ttk.Button(btn_frame, text="Add Rule", command=self.show_add_rule_dialog).pack(side='left', padx=5)
        ttk.Button(btn_frame, text="Delete Rule", command=self.delete_selected_rule).pack(side='left', padx=5)
        ttk.Button(btn_frame, text="Refresh", command=self.refresh_rules).pack(side='left', padx=5)

    def setup_logs_tab(self):
        # Log text area
        self.log_text = tk.Text(self.logs_frame, wrap=tk.WORD, height=30)
        self.log_text.pack(expand=True, fill='both', padx=5, pady=5)

        # Scrollbar for logs
        scrollbar = ttk.Scrollbar(self.logs_frame, orient='vertical', command=self.log_text.yview)
        scrollbar.pack(side='right', fill='y')
        self.log_text.configure(yscrollcommand=scrollbar.set)

        # Refresh button
        ttk.Button(self.logs_frame, text="Refresh Logs", command=self.refresh_logs).pack(pady=5)

        # Start log update thread
        self.log_update_thread = threading.Thread(target=self.update_logs_periodically, daemon=True)
        self.log_update_thread.start()

    def setup_settings_tab(self):
        # Firewall status
        status_frame = ttk.LabelFrame(self.settings_frame, text="Firewall Status")
        status_frame.pack(fill='x', padx=5, pady=5)

        self.status_switch = ttk.Button(status_frame, text="Enable Firewall", command=self.toggle_firewall)
        self.status_switch.pack(pady=5)

        # Default policies
        policy_frame = ttk.LabelFrame(self.settings_frame, text="Default Policies")
        policy_frame.pack(fill='x', padx=5, pady=5)

        # Incoming policy
        ttk.Label(policy_frame, text="Incoming:").grid(row=0, column=0, padx=5, pady=5)
        self.incoming_policy = ttk.Combobox(policy_frame, values=['allow', 'deny', 'reject'])
        self.incoming_policy.grid(row=0, column=1, padx=5, pady=5)
        ttk.Button(policy_frame, text="Apply", command=lambda: self.set_policy('incoming')).grid(row=0, column=2, padx=5, pady=5)

        # Outgoing policy
        ttk.Label(policy_frame, text="Outgoing:").grid(row=1, column=0, padx=5, pady=5)
        self.outgoing_policy = ttk.Combobox(policy_frame, values=['allow', 'deny', 'reject'])
        self.outgoing_policy.grid(row=1, column=1, padx=5, pady=5)
        ttk.Button(policy_frame, text="Apply", command=lambda: self.set_policy('outgoing')).grid(row=1, column=2, padx=5, pady=5)

    def show_add_rule_dialog(self):
        dialog = tk.Toplevel(self.root)
        dialog.title("Add New Rule")
        dialog.geometry("400x300")

        # Input fields
        ttk.Label(dialog, text="Source IP:").pack(pady=5)
        source_ip = ttk.Entry(dialog)
        source_ip.pack(pady=5)

        ttk.Label(dialog, text="Destination IP:").pack(pady=5)
        dest_ip = ttk.Entry(dialog)
        dest_ip.pack(pady=5)

        ttk.Label(dialog, text="Port:").pack(pady=5)
        port = ttk.Entry(dialog)
        port.pack(pady=5)

        ttk.Label(dialog, text="Protocol:").pack(pady=5)
        protocol = ttk.Combobox(dialog, values=['tcp', 'udp'])
        protocol.pack(pady=5)

        ttk.Label(dialog, text="Action:").pack(pady=5)
        action = ttk.Combobox(dialog, values=['allow', 'deny', 'reject'])
        action.pack(pady=5)

        def add_rule():
            try:
                self.firewall.add_rule(
                    source_ip.get(),
                    dest_ip.get(),
                    port.get(),
                    protocol.get(),
                    action.get()
                )
                self.refresh_rules()
                dialog.destroy()
                messagebox.showinfo("Success", "Rule added successfully")
            except Exception as e:
                messagebox.showerror("Error", str(e))

        ttk.Button(dialog, text="Add Rule", command=add_rule).pack(pady=20)

    def delete_selected_rule(self):
        selected = self.rules_tree.selection()
        if not selected:
            messagebox.showwarning("Warning", "Please select a rule to delete")
            return

        if messagebox.askyesno("Confirm", "Are you sure you want to delete the selected rule?"):
            try:
                item = self.rules_tree.item(selected[0])
                rule_number = item['values'][0]
                self.firewall.delete_rule(rule_number)
                self.refresh_rules()
                messagebox.showinfo("Success", "Rule deleted successfully")
            except Exception as e:
                messagebox.showerror("Error", str(e))

    def refresh_rules(self):
        try:
            status = self.firewall.get_status()
            self.rules_tree.delete(*self.rules_tree.get_children())
            
            for rule in status['rules']:
                # Parse rule string and add to tree
                parts = rule.split()
                if len(parts) >= 6:
                    self.rules_tree.insert('', 'end', values=(
                        len(self.rules_tree.get_children()) + 1,
                        parts[0],  # action
                        parts[2],  # source
                        parts[4],  # destination
                        parts[6],  # port
                        parts[8]   # protocol
                    ))
        except Exception as e:
            messagebox.showerror("Error", f"Failed to refresh rules: {str(e)}")

    def refresh_logs(self):
        try:
            logs = self.firewall.get_logs()
            self.log_text.delete(1.0, tk.END)
            self.log_text.insert(tk.END, ''.join(logs))
        except Exception as e:
            messagebox.showerror("Error", f"Failed to refresh logs: {str(e)}")

    def update_logs_periodically(self):
        while True:
            self.refresh_logs()
            time.sleep(5)

    def toggle_firewall(self):
        try:
            status = self.firewall.get_status()
            if status['enabled']:
                self.firewall.disable_firewall()
                self.status_switch.configure(text="Enable Firewall")
            else:
                self.firewall.enable_firewall()
                self.status_switch.configure(text="Disable Firewall")
            self.update_status()
        except Exception as e:
            messagebox.showerror("Error", str(e))

    def set_policy(self, direction: str):
        try:
            policy = getattr(self, f"{direction}_policy").get()
            self.firewall.set_default_policy(direction, policy)
            messagebox.showinfo("Success", f"Default {direction} policy set to {policy}")
        except Exception as e:
            messagebox.showerror("Error", str(e))

    def update_status(self):
        try:
            status = self.firewall.get_status()
            self.status_var.set(f"Firewall Status: {'Enabled' if status['enabled'] else 'Disabled'}")
            self.status_switch.configure(text="Disable Firewall" if status['enabled'] else "Enable Firewall")
        except Exception as e:
            self.status_var.set(f"Error: {str(e)}") 