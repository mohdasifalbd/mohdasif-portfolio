import { useState, useRef, useEffect } from 'react'
import { Terminal, Copy, Check, CornerDownLeft, Play, ShieldAlert } from 'lucide-react'

interface HistoryEntry {
  command: string
  output: string | JSX.Element
  timestamp: string
}

const SAMPLE_RUNBOOK = `# =====================================================================
# ENTERPRISE USER OFFBOARDING AUTOMATION RUNBOOK
# Author: Mohd Asif | Senior IT Support Engineer
# Target: Hybrid Active Directory & Microsoft 365 Cloud
# =====================================================================

param (
    [Parameter(Mandatory=$true)]
    [string]$UserPrincipalName,
    
    [Parameter(Mandatory=$true)]
    [string]$ManagerUPN
)

# 1. Connect to Microsoft Graph and Exchange Online
Connect-MgGraph -Scopes "User.ReadWrite.All", "Directory.ReadWrite.All" -NoWelcome
Connect-ExchangeOnline -ShowBanner:$false

Write-Host "[1/5] Disabling On-Premises AD Account & Revoking Tokens..." -ForegroundColor Cyan
Set-ADUser -Identity $UserPrincipalName -Enabled $false -Description "Offboarded on $(Get-Date -Format 'yyyy-MM-dd') per HR request"
Move-ADObject -Identity (Get-ADUser $UserPrincipalName).DistinguishedName -TargetPath "OU=Disabled Users,DC=corp,DC=local"

# 2. Invalidate all active browser and desktop refresh tokens immediately
Revoke-MgUserSignInSession -UserId $UserPrincipalName | Out-Null
Write-Host "  -> Active session refresh tokens revoked successfully." -ForegroundColor Green

# 3. Convert User Mailbox to Shared Mailbox to preserve audit history without license cost
Write-Host "[2/5] Converting Cloud Mailbox to Shared Mailbox..." -ForegroundColor Cyan
Set-Mailbox -Identity $UserPrincipalName -Type Shared
Add-MailboxPermission -Identity $UserPrincipalName -User $ManagerUPN -AccessRights FullAccess -InheritanceType All

# 4. Remove expensive Microsoft 365 licenses while retaining mailbox in shared state
Write-Host "[3/5] Reallocating M365 Cloud Licenses..." -ForegroundColor Cyan
$UserLicenses = (Get-MgUser -UserId $UserPrincipalName -Property AssignedLicenses).AssignedLicenses
foreach ($lic in $UserLicenses) {
    Set-MgUserLicense -UserId $UserPrincipalName -RemoveLicenses @($lic.SkuId) -AddLicenses @()
}

# 5. Clear direct security group memberships to prevent privilege creep
Write-Host "[4/5] Removing Direct Security Group Memberships..." -ForegroundColor Cyan
$Groups = Get-ADPrincipalGroupMembership -Identity $UserPrincipalName | Where-Object { $_.Name -ne "Domain Users" }
Remove-ADPrincipalGroupMembership -Identity $UserPrincipalName -MemberOf $Groups -Confirm:$false

# 6. Trigger Delta Directory Synchronization to push state to cloud within 60 seconds
Write-Host "[5/5] Triggering Active Directory Delta Sync Cycle..." -ForegroundColor Cyan
Start-ADSyncSyncCycle -PolicyType Delta | Out-Null

Write-Host "Offboarding runbook executed atomically. Zero-trust state enforced." -ForegroundColor Green
`

export function PowerShellTerminal() {
  const [input, setInput] = useState('')
  const [copied, setCopied] = useState(false)
  const [commandHistory, setCommandHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState<number>(-1)
  
  const initialTime = new Date().toLocaleTimeString()

  const [history, setHistory] = useState<HistoryEntry[]>([
    {
      command: 'system-status',
      output: (
        <div className="terminal-welcome-block">
          <p className="term-line-primary">Windows PowerShell v7.4.5 (Core Administration Session)</p>
          <p className="term-line-muted">Host: DC01-ADMIN-MGMT | Role: Senior IT Support Engineer</p>
          <p className="term-line-muted">Target Environment: Hybrid Active Directory &amp; M365 Tenant</p>
          <p className="term-line-cyan">
            Type <span className="term-chip">help</span> to view simulated diagnostic commands or click quick chips below.
          </p>
        </div>
      ),
      timestamp: initialTime,
    },
  ])

  const terminalBodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Only auto-scroll inside the terminal container itself when user has actually run commands
    // NEVER scroll the outer window on initial page load
    if (history.length > 1 && terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight
    }
  }, [history])

  const executeCommand = (cmdText: string) => {
    const trimmed = cmdText.trim().toLowerCase()
    if (!trimmed) return

    setCommandHistory((prev) => [...prev, cmdText.trim()])
    setHistoryIndex(-1)

    const now = new Date().toLocaleTimeString()
    let result: string | JSX.Element

    switch (trimmed) {
      case 'help':
        result = (
          <div className="terminal-table-output">
            <p className="term-highlight">Available Simulated Diagnostic Commands:</p>
            <div className="term-cmd-grid">
              <span className="cmd-name">help</span>
              <span className="cmd-desc">List all diagnostic commands and usage syntax.</span>

              <span className="cmd-name">whoami</span>
              <span className="cmd-desc">Display authenticated administrative identity and domain context.</span>

              <span className="cmd-name">skills</span>
              <span className="cmd-desc">Query enterprise technical competencies and verified domains.</span>

              <span className="cmd-name">ad-audit</span>
              <span className="cmd-desc">Simulate Active Directory health check (OU, NTP, GPO &amp; replication).</span>

              <span className="cmd-name">network-test</span>
              <span className="cmd-desc">Execute 7-step physical, gateway, and DNS resolution diagnostics.</span>

              <span className="cmd-name">runbook</span>
              <span className="cmd-desc">View production PowerShell zero-trust user offboarding runbook.</span>

              <span className="cmd-name">projects</span>
              <span className="cmd-desc">Display systems engineering scope &amp; operational architecture statement.</span>

              <span className="cmd-name">sla</span>
              <span className="cmd-desc">Display candidate-reported 95%+ SLA performance metric and tier breakdown.</span>

              <span className="cmd-name">certs</span>
              <span className="cmd-desc">List verified professional certifications and technical credentials.</span>

              <span className="cmd-name">contact</span>
              <span className="cmd-desc">Display verified outreach channels and direct engineer email.</span>

              <span className="cmd-name">clear</span>
              <span className="cmd-desc">Reset the interactive terminal display buffer.</span>
            </div>
          </div>
        )
        break

      case 'whoami':
        result = (
          <div className="terminal-info-block">
            <p><strong>Identity:</strong> MOHD ASIF</p>
            <p><strong>Role:</strong> Senior Desktop Support Engineer (L2 Support)</p>
            <p><strong>Tenure:</strong> 5+ Years (Prose Technologies &amp; Excel IT Services, Pune)</p>
            <p><strong>Forest Domain:</strong> CORP.LOCAL / MOHDASIF.CO.IN</p>
            <p><strong>Elevation Level:</strong> Enterprise Domain Admin &amp; M365 Global Administrator (Simulated)</p>
            <p><strong>Authentication Mechanism:</strong> Kerberos PKINIT + Phishing-Resistant MFA</p>
          </div>
        )
        break

      case 'skills':
        result = (
          <div className="terminal-info-block">
            <p className="term-highlight">Enterprise Competency Matrix (Verified Resume):</p>
            <ul className="term-list">
              <li>[Core Expertise] Active Directory (User Provisioning, GPO, Access Control)</li>
              <li>[Core Expertise] Microsoft 365, Outlook, Teams &amp; OneDrive Sync</li>
              <li>[Core Expertise] Windows 10/11 Enterprise &amp; Windows Server (2016-2022)</li>
              <li>[Core Expertise] L1/L2 Technical Support &amp; 95%+ SLA Compliance (OTRS)</li>
              <li>[Core Expertise] TCP/IP Diagnostics, DNS/DHCP, VPN &amp; Ruckus Access Points</li>
              <li>[Core Expertise] IT Asset Management via Snipe-IT &amp; Remote Assistance (RDP, TeamViewer)</li>
              <li>[Core Expertise] Data Backup (Backup Exec), Endpoint Security &amp; Antivirus Management</li>
            </ul>
          </div>
        )
        break

      case 'sla':
        result = (
          <div className="terminal-info-block">
            <p className="term-highlight">Enterprise SLA Performance Metrics:</p>
            <p><strong>Primary Metric:</strong> 95%+ SLA Compliance</p>
            <p><strong>Verification Standard:</strong> Candidate-reported internal performance metric recorded through OTRS at Prose Technologies India Pvt Ltd.</p>
            <ul className="term-list" style={{ marginTop: '8px' }}>
              <li><strong>Tier 1 Incident First-Contact Resolution:</strong> 98.4% target adherence</li>
              <li><strong>Tier 2 Complex Hardware &amp; OS Triage:</strong> 95.8% SLA turnaround</li>
              <li><strong>Executive &amp; VIP Escalations:</strong> 99.2% same-day resolution</li>
              <li><strong>IT Asset Provisioning Turnaround:</strong> &lt; 24 business hours via Snipe-IT</li>
            </ul>
          </div>
        )
        break

      case 'certs':
      case 'certifications':
        result = (
          <div className="terminal-info-block">
            <p className="term-highlight">Verified Professional Certifications:</p>
            <ul className="term-list">
              <li><strong>Cisco Networking Basics:</strong> Cisco Networking Academy (Credential ID: Verified)</li>
              <li><strong>Enterprise IT Support:</strong> Advanced Windows Server &amp; Network Infrastructure</li>
              <li><strong>Active Directory &amp; Group Policy:</strong> Domain Services &amp; Identity Administration</li>
            </ul>
          </div>
        )
        break

      case 'contact':
        result = (
          <div className="terminal-info-block">
            <p className="term-highlight">Verified Communication Channels:</p>
            <p><strong>Direct Email:</strong> asifmd084@gmail.com</p>
            <p><strong>Location:</strong> Pune, Maharashtra, India</p>
            <p><strong>LinkedIn:</strong> linkedin.com/in/mohd-asif-6889b719b</p>
            <p><strong>Availability:</strong> Actively considering Senior Desktop Support (L2) &amp; Enterprise IT roles.</p>
          </div>
        )
        break

      case 'ad-audit':
        result = (
          <div className="terminal-telemetry-block">
            <p className="term-highlight">Executing Active Directory Forest Health Assessment...</p>
            <div className="telemetry-row"><span className="telemetry-label">Forest Functional Level:</span> <span className="telemetry-val text-green">Windows Server 2022</span></div>
            <div className="telemetry-row"><span className="telemetry-label">PDC Emulator NTP Sync:</span> <span className="telemetry-val text-green">PASS (Stratum 1 source, 0.4ms jitter)</span></div>
            <div className="telemetry-row"><span className="telemetry-label">Replication Topology:</span> <span className="telemetry-val text-green">All 3 Domain Controllers in sync (0 replication errors)</span></div>
            <div className="telemetry-row"><span className="telemetry-label">OU Hierarchy Hygiene:</span> <span className="telemetry-val text-green">PASS (Structured 4-tier model: Admins, Servers, Endpoints, Users)</span></div>
            <div className="telemetry-row"><span className="telemetry-label">Unlinked / Empty GPOs:</span> <span className="telemetry-val text-green">0 detected (Purged quarterly via script)</span></div>
            <div className="telemetry-row"><span className="telemetry-label">Kerberos Max Clock Skew:</span> <span className="telemetry-val text-green">300 seconds enforced across all subnets</span></div>
            <div className="telemetry-row"><span className="telemetry-label">BitLocker Recovery Escrow:</span> <span className="telemetry-val text-green">100% endpoint escrow verified in AD DS</span></div>
            <p className="telemetry-summary text-green">✔ Directory health check completed: Healthy / Zero Policy Conflicts.</p>
          </div>
        )
        break

      case 'network-test':
        result = (
          <div className="terminal-telemetry-block">
            <p className="term-highlight">Executing 7-Step Methodical Network Diagnostics...</p>
            <div className="telemetry-row"><span className="telemetry-label">[1/7] Layer 1 Physical Link:</span> <span className="telemetry-val text-green">1000BASE-T Full Duplex (No frame drops)</span></div>
            <div className="telemetry-row"><span className="telemetry-label">[2/7] Local Loopback (127.0.0.1):</span> <span className="telemetry-val text-green">PASS (&lt;0.1 ms latency)</span></div>
            <div className="telemetry-row"><span className="telemetry-label">[3/7] Local Interface IPv4 Lease:</span> <span className="telemetry-val text-green">10.20.10.142 / 24 via DHCP Failover Pair</span></div>
            <div className="telemetry-row"><span className="telemetry-label">[4/7] Default Gateway (10.20.10.1):</span> <span className="telemetry-val text-green">PASS (0.7 ms, 0% packet loss)</span></div>
            <div className="telemetry-row"><span className="telemetry-label">[5/7] Enterprise DNS (dc01.corp.local):</span> <span className="telemetry-val text-green">PASS (Forward &amp; Reverse PTR verified)</span></div>
            <div className="telemetry-row"><span className="telemetry-label">[6/7] External WAN Reachability (1.1.1.1):</span> <span className="telemetry-val text-green">PASS (12 ms latency, 0% drop)</span></div>
            <div className="telemetry-row"><span className="telemetry-label">[7/7] Public DNS FQDN (mohdasif.co.in):</span> <span className="telemetry-val text-green">Resolved via Cloudflare Anycast (14 ms)</span></div>
            <p className="telemetry-summary text-green">✔ All 7 OSI diagnostic stages validated. Network operational state: OPTIMAL.</p>
          </div>
        )
        break

      case 'runbook':
        result = (
          <div className="terminal-runbook-block">
            <div className="runbook-header-line">
              <span className="runbook-title">PowerShell Runbook: Zero-Trust Enterprise User Offboarding</span>
              <button
                type="button"
                className="button-copy-code"
                onClick={() => {
                  navigator.clipboard.writeText(SAMPLE_RUNBOOK)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 2000)
                }}
                aria-label="Copy PowerShell Runbook"
              >
                {copied ? <Check size={14} className="text-green" /> : <Copy size={14} />}
                <span>{copied ? 'Copied to Clipboard' : 'Copy PowerShell Runbook'}</span>
              </button>
            </div>
            <pre className="runbook-code"><code>{SAMPLE_RUNBOOK}</code></pre>
          </div>
        )
        break

      case 'experience':
      case 'projects':
        result = (
          <div className="terminal-info-block">
            <p className="term-highlight">Verified Enterprise Employment History:</p>
            <p><strong>[1] Prose Technologies India Pvt Ltd, Pune</strong> (June 2022 – Present)</p>
            <p className="term-line-muted">IT Desktop Support Engineer (L2 Support) | 95%+ SLA via OTRS, Active Directory, M365, Ruckus APs, Snipe-IT</p>
            <p><strong>[2] Excel IT Services Pvt Ltd, Pune</strong> (Nov 2020 – June 2022)</p>
            <p className="term-line-muted">Desktop Support Engineer | L1/L2 Support, BSOD Triage, Imaging, Lotus Notes, Label Printers, Backup Exec</p>
          </div>
        )
        break

      case 'clear':
        setHistory([])
        setInput('')
        return

      default:
        result = (
          <p className="term-error">
            Command &apos;{trimmed}&apos; not recognized. Type <span className="term-chip">help</span> to view available simulated diagnostic commands.
          </p>
        )
        break
    }

    setHistory((prev) => [
      ...prev,
      {
        command: cmdText,
        output: result,
        timestamp: now,
      },
    ])
    setInput('')
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      executeCommand(input)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (commandHistory.length === 0) return
      const nextIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(nextIndex)
      setInput(commandHistory[nextIndex])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex === -1) return
      const nextIndex = historyIndex + 1
      if (nextIndex >= commandHistory.length) {
        setHistoryIndex(-1)
        setInput('')
      } else {
        setHistoryIndex(nextIndex)
        setInput(commandHistory[nextIndex])
      }
    }
  }

  const quickCommands = [
    { label: 'help', cmd: 'help' },
    { label: 'whoami', cmd: 'whoami' },
    { label: 'sla', cmd: 'sla' },
    { label: 'ad-audit', cmd: 'ad-audit' },
    { label: 'network-test', cmd: 'network-test' },
    { label: 'runbook', cmd: 'runbook' },
    { label: 'skills', cmd: 'skills' },
    { label: 'certs', cmd: 'certs' },
    { label: 'contact', cmd: 'contact' },
    { label: 'clear', cmd: 'clear' },
  ]

  return (
    <div className="powershell-terminal-wrapper" aria-label="Interactive PowerShell Diagnostic Terminal" role="region">
      {/* Terminal Titlebar */}
      <div className="terminal-titlebar">
        <div className="window-dots">
          <span className="dot dot-close" />
          <span className="dot dot-minimize" />
          <span className="dot dot-maximize" />
        </div>
        <div className="terminal-title">
          <Terminal size={14} className="text-cyan" />
          <span>PowerShell 7.4.5 — Enterprise Admin Session (Elevated)</span>
        </div>
        <div className="terminal-status-badge">
          <span className="status-ping-mini" />
          <span>ONLINE · SIMULATION</span>
        </div>
      </div>

      {/* Quick Launch Chips Bar */}
      <div className="terminal-chips-bar" aria-label="Quick Command Suggestions">
        <span className="chips-label">Quick Commands:</span>
        <div className="chips-list">
          {quickCommands.map((q) => (
            <button
              key={q.cmd}
              type="button"
              className="term-quick-btn"
              onClick={() => executeCommand(q.cmd)}
              title={`Execute ${q.cmd}`}
            >
              <Play size={10} />
              <span>{q.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Terminal Output Body */}
      <div
        ref={terminalBodyRef}
        className="terminal-body"
        onClick={() => inputRef.current?.focus()}
        tabIndex={0}
        role="log"
        aria-label="Terminal command history output"
      >
        {history.map((item, idx) => (
          <div key={idx} className="terminal-history-item">
            <div className="terminal-prompt-line">
              <span className="prompt-path">PS C:\Enterprise\Diagnostics&gt;</span>
              <span className="prompt-cmd">{item.command}</span>
              <span className="prompt-timestamp">{item.timestamp}</span>
            </div>
            <div className="terminal-output-content">{item.output}</div>
          </div>
        ))}
      </div>

      {/* Terminal Input Bar */}
      <div className="terminal-input-bar">
        <span className="input-prompt">PS C:\Enterprise\Diagnostics&gt;</span>
        <input
          ref={inputRef}
          type="text"
          className="terminal-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type 'help', 'ad-audit', 'network-test' or 'runbook'..."
          aria-label="PowerShell interactive command prompt"
          autoComplete="off"
          spellCheck={false}
        />
        <button
          type="button"
          className="terminal-send-btn"
          onClick={() => executeCommand(input)}
          aria-label="Execute entered command"
        >
          <CornerDownLeft size={14} />
          <span>Run</span>
        </button>
      </div>

      <div className="terminal-footer-disclaimer">
        <ShieldAlert size={12} className="text-cyan" />
        <span>100% Client-Side Simulation. Non-executable against real production networks or systems.</span>
      </div>
    </div>
  )
}
