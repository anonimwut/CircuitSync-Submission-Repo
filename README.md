# CircuitSync
CircuitSync is a platform that bidirectionally translates between human-interpretable graphical circuit schematics and structured text representations, enabling LLMs to interpret and update both circuits and code. 

Follow these steps to set up and run Circuit Sync locally

## Frontend Setup
1. Clone the respository and go to root directory
```bash
git clone https://github.com/zenglhardt/embedded-llm.git
cd embedded-llm
```

2. Install dependencies
```bash
npm install --legacy-peer-deps
```

3. Start the Frontend Server
```bash
npm run dev
```

## Backend Setup
1. Install and Configure Arduino CLI

Install Arduino CLI
```bash
# Window
winget install Arduino.ArduinoCLI
```
```bash
# macOS
brew install arduino-cli
```

Initialize Arduino CLI configuration
```bash
arduino-cli config init
arduino-cli core update-index
```

Install Arduino board packages
```bash
# Arduino Uno, Nano, etc.
arduino-cli core install arduino:avr
# Arduino Nano 33 BLE
arduino-cli core install arduino:mbed_nano
```

3. Set up OpenAI environment variables

Install OpenAI inside backend directory
```bash
cd backend
npm install openai
```

CircuitSync expects you to setup API key via the environment variable

```bash
# Windows
setx OPENAI_API_KEY "your_api_key_here"
```
```bash
# macOS
echo "export OPENAI_API_KEY='your_api_key_here'" >> ~/.zshrc
source ~/.zshrc
```

Use the following command to confirm that you have set your environment variable
```bash 
echo %OPENAI_API_KEY%
```

4. Start the Backend Server
```bash
npm install
node server.js
```

