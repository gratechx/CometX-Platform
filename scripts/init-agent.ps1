<#
.SYNOPSIS
    Initializes a new agent in the agents directory.

.PARAMETER AgentName
    Name of the agent (AG1, AG2, AG3, or custom).

.PARAMETER Template
    Template to use: understanding, orchestration, reporting.

.EXAMPLE
    .\init-agent.ps1 -AgentName "AG1" -Template "understanding"
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [ValidatePattern("^AG[1-9]$|^[A-Za-z]+Agent$")]
    [string]$AgentName,

    [Parameter(Mandatory = $false)]
    [ValidateSet("understanding", "orchestration", "reporting")]
    [string]$Template = "understanding"
)

$ErrorActionPreference = 'Stop'

$agentPath = Join-Path $PSScriptRoot "..\agents\$AgentName"

if (Test-Path $agentPath) {
    Write-Error "Agent '$AgentName' already exists at: $agentPath"
    exit 1
}

Write-Host "Creating agent: $AgentName with template: $Template" -ForegroundColor Cyan

# Create directory structure
New-Item -ItemType Directory -Path $agentPath -Force | Out-Null
New-Item -ItemType Directory -Path "$agentPath\src" -Force | Out-Null
New-Item -ItemType Directory -Path "$agentPath\tests" -Force | Out-Null

# Create main agent file based on template
$agentCode = switch ($Template) {
    "understanding" {
@"
# ${AgentName} - Understanding Agent
# Responsibility: Parse input, extract context, identify intent

import json
from datetime import datetime, timezone

class ${AgentName}:
    def __init__(self):
        self.version = "1.0.0"
        self.next_agent = "AG2"
    
    def process(self, input_data: dict) -> dict:
        """Parse input and extract context."""
        timestamp = datetime.now(timezone.utc).isoformat()
        
        result = {
            "agent": "${AgentName}",
            "version": self.version,
            "timestamp": timestamp,
            "task": "ParseUserInput",
            "status": "success",
            "input": input_data,
            "output": {
                "intent": self._extract_intent(input_data),
                "entities": self._extract_entities(input_data),
                "confidence": 0.95
            },
            "nextAgent": self.next_agent
        }
        
        return result
    
    def _extract_intent(self, data: dict) -> str:
        # TODO: Implement intent extraction logic
        return "Unknown"
    
    def _extract_entities(self, data: dict) -> dict:
        # TODO: Implement entity extraction logic
        return {}

if __name__ == "__main__":
    agent = ${AgentName}()
    sample_input = {"source": "CLI", "raw": "Test input"}
    result = agent.process(sample_input)
    print(json.dumps(result, indent=2))
"@
    }
    "orchestration" {
@"
# ${AgentName} - Orchestration Agent
# Responsibility: Route tasks, coordinate agents, manage workflow

import json
from datetime import datetime, timezone

class ${AgentName}:
    def __init__(self):
        self.version = "1.0.0"
        self.next_agent = "AG3"
    
    def process(self, input_artifact: str) -> dict:
        """Orchestrate tasks based on AG1 output."""
        timestamp = datetime.now(timezone.utc).isoformat()
        
        with open(input_artifact, 'r') as f:
            ag1_output = json.load(f)
        
        tasks = self._plan_tasks(ag1_output)
        
        result = {
            "agent": "${AgentName}",
            "version": self.version,
            "timestamp": timestamp,
            "task": "OrchestrateTasks",
            "status": "success",
            "input": {"fromAgent": "AG1", "artifactPath": input_artifact},
            "tasks": tasks,
            "nextAgent": self.next_agent
        }
        
        return result
    
    def _plan_tasks(self, ag1_output: dict) -> list:
        # TODO: Implement task planning logic
        return []

if __name__ == "__main__":
    agent = ${AgentName}()
    print(f"{agent.__class__.__name__} v{agent.version} ready")
"@
    }
    "reporting" {
@"
# ${AgentName} - Reporting Agent
# Responsibility: Format output, notify channels, deliver results

import json
from datetime import datetime, timezone

class ${AgentName}:
    def __init__(self):
        self.version = "1.0.0"
        self.next_agent = None  # Terminal agent
    
    def process(self, input_artifact: str) -> dict:
        """Generate and deliver report based on AG2 output."""
        timestamp = datetime.now(timezone.utc).isoformat()
        
        with open(input_artifact, 'r') as f:
            ag2_output = json.load(f)
        
        delivery = self._deliver(ag2_output)
        
        result = {
            "agent": "${AgentName}",
            "version": self.version,
            "timestamp": timestamp,
            "task": "DeliverReport",
            "status": "success",
            "input": {"fromAgent": "AG2", "artifactPath": input_artifact},
            "delivery": delivery,
            "nextAgent": self.next_agent
        }
        
        return result
    
    def _deliver(self, ag2_output: dict) -> dict:
        # TODO: Implement delivery logic (Email, Teams, etc.)
        return {"channels": []}

if __name__ == "__main__":
    agent = ${AgentName}()
    print(f"{agent.__class__.__name__} v{agent.version} ready")
"@
    }
}

Set-Content -Path "$agentPath\src\agent.py" -Value $agentCode -Encoding UTF8

# Create __init__.py
Set-Content -Path "$agentPath\src\__init__.py" -Value "from .agent import ${AgentName}" -Encoding UTF8

# Create test file
$testCode = @"
import pytest
from src.agent import ${AgentName}

def test_agent_init():
    agent = ${AgentName}()
    assert agent.version == "1.0.0"

def test_agent_process():
    agent = ${AgentName}()
    # TODO: Add actual test cases
    pass
"@
Set-Content -Path "$agentPath\tests\test_agent.py" -Value $testCode -Encoding UTF8

# Create README
$readme = @"
# ${AgentName}

## Role
$Template agent in the Comet X pipeline.

## Usage
``````python
from agents.${AgentName}.src import ${AgentName}

agent = ${AgentName}()
result = agent.process(input_data)
``````

## Tests
``````bash
pytest agents/${AgentName}/tests/
``````
"@
Set-Content -Path "$agentPath\README.md" -Value $readme -Encoding UTF8

Write-Host "Agent '$AgentName' created successfully at: $agentPath" -ForegroundColor Green
Write-Host "Structure:" -ForegroundColor Yellow
Get-ChildItem -Path $agentPath -Recurse | ForEach-Object {
    $depth = ($_.FullName -replace [regex]::Escape($agentPath), '').Split([IO.Path]::DirectorySeparatorChar).Count - 1
    if ($depth -ge 0) {
        $indent = "  " * $depth
        Write-Host "$indent$($_.Name)"
    }
}
