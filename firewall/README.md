# Parrot OS Firewall Manager

A graphical user interface (GUI) application for managing the Uncomplicated Firewall (UFW) on Parrot OS. This application provides an intuitive interface for managing firewall rules, viewing logs, and configuring firewall settings.

## Features

- View and manage firewall rules
- Add, edit, and delete rules
- Enable/disable firewall
- Configure default policies
- Real-time log monitoring
- Rate limiting support
- Application profile management

## Requirements

- Python 3.6 or higher
- Parrot OS (or any Linux distribution with UFW)
- Root privileges (required for firewall management)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd firewall-manager
```

2. Install the required dependencies:
```bash
pip install -r requirements.txt
```

3. Make sure UFW is installed on your system:
```bash
sudo apt-get install ufw
```

## Usage

1. Run the application with root privileges:
```bash
sudo python3 main.py
```

2. The main window will open with three tabs:
   - Rules: View and manage firewall rules
   - Logs: Monitor firewall logs in real-time
   - Settings: Configure firewall status and default policies

3. To add a new rule:
   - Click the "Add Rule" button
   - Fill in the required information (source IP, destination IP, port, protocol, action)
   - Click "Add Rule" to apply

4. To delete a rule:
   - Select the rule from the list
   - Click the "Delete Rule" button
   - Confirm the deletion

5. To enable/disable the firewall:
   - Go to the Settings tab
   - Click the "Enable Firewall" or "Disable Firewall" button

6. To set default policies:
   - Go to the Settings tab
   - Select the desired policy for incoming and outgoing traffic
   - Click "Apply" for each policy

## Security Considerations

- The application requires root privileges to manage the firewall
- Always review rules before applying them
- Be cautious when changing default policies
- Monitor logs regularly for suspicious activity

## Troubleshooting

If you encounter any issues:

1. Make sure you're running the application with root privileges
2. Check if UFW is properly installed and running
3. Verify that you have the required Python packages installed
4. Check the application logs for error messages

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the LICENSE file for details. 