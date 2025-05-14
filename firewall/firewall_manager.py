import subprocess
import re
import os
import logging
from typing import List, Dict, Optional, Tuple

class FirewallManager:
    def __init__(self):
        self.logger = logging.getLogger(__name__)
        self._check_root_privileges()

    def _check_root_privileges(self) -> None:
        """Check if the script is running with root privileges."""
        if os.geteuid() != 0:
            raise PermissionError("This application requires root privileges to manage the firewall.")

    def _run_command(self, command: str) -> Tuple[str, str]:
        """Execute a UFW command and return the output."""
        try:
            process = subprocess.Popen(
                command.split(),
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True
            )
            stdout, stderr = process.communicate()
            return stdout.strip(), stderr.strip()
        except Exception as e:
            self.logger.error(f"Error executing command '{command}': {str(e)}")
            raise

    def get_status(self) -> Dict:
        """Get the current firewall status."""
        stdout, stderr = self._run_command("ufw status verbose")
        if stderr:
            raise Exception(f"Error getting status: {stderr}")

        status = {
            "enabled": "Status: active" in stdout,
            "default_incoming": re.search(r"Default: .* \(incoming\)", stdout).group(0),
            "default_outgoing": re.search(r"Default: .* \(outgoing\)", stdout).group(0),
            "rules": []
        }

        # Parse rules
        rules_section = stdout.split("To")[1:] if "To" in stdout else []
        for rule in rules_section:
            if rule.strip():
                status["rules"].append(rule.strip())

        return status

    def add_rule(self, source_ip: str, dest_ip: str, port: str, protocol: str, action: str) -> None:
        """Add a new firewall rule."""
        if action not in ["allow", "deny", "reject"]:
            raise ValueError("Action must be one of: allow, deny, reject")
        if protocol not in ["tcp", "udp"]:
            raise ValueError("Protocol must be either tcp or udp")

        command = f"ufw {action} from {source_ip} to {dest_ip} port {port} proto {protocol}"
        stdout, stderr = self._run_command(command)
        if stderr:
            raise Exception(f"Error adding rule: {stderr}")

    def delete_rule(self, rule_number: int) -> None:
        """Delete a firewall rule by its number."""
        command = f"ufw delete {rule_number}"
        stdout, stderr = self._run_command(command)
        if stderr:
            raise Exception(f"Error deleting rule: {stderr}")

    def set_default_policy(self, direction: str, policy: str) -> None:
        """Set the default policy for incoming or outgoing traffic."""
        if direction not in ["incoming", "outgoing"]:
            raise ValueError("Direction must be either incoming or outgoing")
        if policy not in ["allow", "deny", "reject"]:
            raise ValueError("Policy must be one of: allow, deny, reject")

        command = f"ufw default {policy} {direction}"
        stdout, stderr = self._run_command(command)
        if stderr:
            raise Exception(f"Error setting default policy: {stderr}")

    def enable_firewall(self) -> None:
        """Enable the firewall."""
        stdout, stderr = self._run_command("ufw enable")
        if stderr:
            raise Exception(f"Error enabling firewall: {stderr}")

    def disable_firewall(self) -> None:
        """Disable the firewall."""
        stdout, stderr = self._run_command("ufw disable")
        if stderr:
            raise Exception(f"Error disabling firewall: {stderr}")

    def get_logs(self, lines: int = 100) -> List[str]:
        """Get the most recent firewall logs."""
        try:
            with open("/var/log/ufw.log", "r") as f:
                return f.readlines()[-lines:]
        except Exception as e:
            self.logger.error(f"Error reading firewall logs: {str(e)}")
            return []

    def add_rate_limit(self, ip: str, limit: str) -> None:
        """Add a rate limiting rule for a specific IP."""
        command = f"ufw limit from {ip}"
        stdout, stderr = self._run_command(command)
        if stderr:
            raise Exception(f"Error adding rate limit: {stderr}")

    def add_application_profile(self, profile: str, action: str) -> None:
        """Add a rule for an application profile."""
        if action not in ["allow", "deny"]:
            raise ValueError("Action must be either allow or deny")
        
        command = f"ufw {action} {profile}"
        stdout, stderr = self._run_command(command)
        if stderr:
            raise Exception(f"Error adding application profile: {stderr}") 