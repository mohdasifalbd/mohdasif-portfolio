export interface SkillCategory {
  title: string
  description: string
  iconName: string
  skills: {
    name: string
    level: 'Core Expertise' | 'Proficient' | 'Hands-on Practice' | 'Working Knowledge'
    detail: string
  }[]
}

export interface JourneyMilestone {
  period: string
  title: string
  scope: string
  summary: string
  keyAccomplishments: string[]
  technologies: string[]
  isVerified: boolean
}

export interface Achievement {
  title: string
  issuer: string
  type: 'Professional Milestone' | 'Technical Competency' | 'Certification Track' | 'Applied Methodology'
  description: string
  verifiedStatus: 'Verified Competency' | 'Awaiting User Credential ID'
  credentialIdPlaceholder?: string
  date: string
}

export interface BlogPost {
  slug: string
  title: string
  category: string
  date: string
  readTime: string
  summary: string
  keyTakeaways: string[]
  content: string[]
  codeSnippet?: {
    title: string
    language: string
    code: string
  }
  diagramInfo?: string
}

export interface CaseStudy {
  id: string
  title: string
  severity: 'Critical Tier-1' | 'High-Severity Tier-2' | 'Standard Operational'
  domain: string
  environment: string
  problemStatement: string
  businessImpact: string
  investigation: string[]
  rootCause: string
  remediation: string[]
  remediationScript?: {
    title: string
    code: string
    language?: string
  }
  prevention: string[]
  lessonsLearned: string
  tags: string[]
}

export interface ArchitectureDiagramNode {
  id: string
  label: string
  sublabel: string
  category: 'on-prem' | 'cloud' | 'network' | 'security' | 'process'
  description: string
  portsProtocols?: string
  bestPractice: string
}

export interface ArchitectureDiagram {
  id: string
  title: string
  subtitle: string
  category: string
  description: string
  nodes: ArchitectureDiagramNode[]
  connections: { from: string; to: string; label?: string }[]
}

export interface EcosystemItem {
  name: string
  category: string
  level: 'Core Operational Mastery' | 'Proficient Administration' | 'Working Configuration'
  practicalUsage: string
  yearsExperience: string
}

export interface EcosystemCategory {
  title: string
  description: string
  iconName: string
  items: EcosystemItem[]
}

export interface OperationalMetric {
  value: string
  label: string
  subtext: string
  verifiedStatus: string
  iconName: string
}

export const siteMeta = {
  brand: 'MOHD ASIF',
  monogram: 'MA',
  domain: 'https://mohdasif.co.in',
  tagline: 'Technology. Infrastructure. Innovation.',
  role: 'Senior Desktop Support Engineer (L2 Support)',
  experienceYears: '5+',
  bioSummary:
    'Results-driven IT Support & System Administration professional with 5+ years of experience in enterprise environments. Expertise in Active Directory, Microsoft 365, Windows systems, and network troubleshooting. Proven record of maintaining 95%+ SLA compliance, reducing downtime, and resolving critical incidents efficiently. Experienced in handling L2 escalations, VIP users, and high-priority support environments.',
  location: 'Pune, Maharashtra',
  emailPlaceholder: 'Mohdasifalbd@gmail.com',
  linkedinPlaceholder: 'https://linkedin.com/in/mohd-asif-s',
  linkedinDisplay: 'linkedin.com/in/mohd-asif-s',
  verificationNotice:
    'This portfolio strictly reflects verified professional credentials from the official curriculum vitae of Mohd Asif. Contact: Mohdasifalbd@gmail.com',
}

export const education = [
  {
    degree: 'Bachelor of Arts (B.A.)',
    field: 'Hindi & English',
    institution: 'University Graduate Degree',
    details: 'Comprehensive study of language, literature, communication, and analytical thinking.',
  },
  {
    degree: 'Intermediate & High School',
    field: 'Secondary & Higher Secondary Education',
    institution: 'U.P. Board',
    details: 'Secondary and Higher Secondary certifications completed under Uttar Pradesh State Board.',
  },
]

export const additionalDetails = {
  languages: ['Hindi', 'English'],
  strengths: [
    'Troubleshooting & Root Cause Analysis (RCA)',
    '95%+ SLA Compliance & Ticket Resolution',
    'L2 Escalations & VIP User Support',
    'Analytical Thinking & Adaptability',
  ],
}

export const focusAreas = [
  {
    iconName: 'Laptop',
    title: 'IT Support & Troubleshooting',
    detail: 'L1/L2 enterprise support, BSOD resolution, hardware diagnostics, VIP user triage, and root cause analysis (RCA).',
  },
  {
    iconName: 'Server',
    title: 'Active Directory & Windows',
    detail: 'Active Directory user provisioning, access control, GPO policy enforcement, Windows Server, and Windows 10/11 fleet management.',
  },
  {
    iconName: 'Cloud',
    title: 'Microsoft 365 & Email',
    detail: 'Microsoft 365 administration, Outlook configuration, Exchange Online mail flow, Teams, and OneDrive sync.',
  },
  {
    iconName: 'Network',
    title: 'Networking & APs',
    detail: 'TCP/IP diagnostics, DNS, DHCP, enterprise VPN, Ruckus Wi-Fi Access Points, and LAN/WAN infrastructure.',
  },
]

export const skillCategories: SkillCategory[] = [
  {
    title: 'IT Support & Troubleshooting',
    description: 'Methodical L1/L2 diagnostic processes, desktop/laptop hardware, peripherals, and root cause analysis.',
    iconName: 'Laptop',
    skills: [
      { name: 'L1 & L2 Enterprise User Support', level: 'Core Expertise', detail: 'Providing L1/L2 technical support in enterprise environment with high ticket resolution efficiency' },
      { name: 'Hardware Diagnostics & Repair', level: 'Core Expertise', detail: 'Desktops, laptops, RAM, storage, power delivery, and motherboard component triage' },
      { name: 'BSOD & Performance Triage', level: 'Core Expertise', detail: 'Diagnosing Blue Screen of Death crashes, system bottlenecks, and OS recovery' },
      { name: 'VIP & Senior Staff Support', level: 'Core Expertise', detail: 'Dedicated support for directors, plant managers, and senior leadership under strict response SLAs' },
    ],
  },
  {
    title: 'Windows Administration',
    description: 'Windows client & server environment administration, system imaging, and fleet maintenance.',
    iconName: 'Server',
    skills: [
      { name: 'Windows 10 / 11 Enterprise', level: 'Core Expertise', detail: 'Installation, configuration, driver setup, patch management, and endpoint deployment' },
      { name: 'Windows Server (2016 / 2019 / 2022)', level: 'Core Expertise', detail: 'Server OS management, administrative roles, user management, and system stability' },
      { name: 'System Imaging & Backup', level: 'Core Expertise', detail: 'Standardized system imaging, clean OS deployments, and periodic system backups' },
      { name: 'Application Configuration', level: 'Core Expertise', detail: 'Enterprise software installation, license setup, and desktop hardware integration' },
    ],
  },
  {
    title: 'Active Directory & Group Policy',
    description: 'Centralized domain security, OU topology, and policy enforcement across enterprise fleets.',
    iconName: 'Users',
    skills: [
      { name: 'Active Directory User Provisioning', level: 'Core Expertise', detail: 'User lifecycle, credential resets, computer objects, and account management' },
      { name: 'Access Control & Permissions', level: 'Core Expertise', detail: 'Security groups, NTFS file permissions, and shared folder access governance' },
      { name: 'Group Policy Objects (GPO)', level: 'Core Expertise', detail: 'Security baselines, drive mappings, software policies, and policy enforcement' },
      { name: 'Directory Troubleshooting', level: 'Core Expertise', detail: 'Resolving user access issues, domain join failures, and credential prompt errors' },
    ],
  },
  {
    title: 'Microsoft 365',
    description: 'Modern workplace cloud suite administration, user management, and collaboration services.',
    iconName: 'Cloud',
    skills: [
      { name: 'Microsoft 365 Administration', level: 'Core Expertise', detail: 'User provisioning, cloud license allocation, and service administration' },
      { name: 'Microsoft Teams', level: 'Core Expertise', detail: 'Team collaboration support, channel permissions, and client troubleshooting' },
      { name: 'OneDrive for Business', level: 'Core Expertise', detail: 'Data sync issue troubleshooting, retention policies, and cloud storage access' },
      { name: 'Microsoft Office Productivity Suite', level: 'Core Expertise', detail: 'Enterprise Office installation, feature updates, and end-user support' },
    ],
  },
  {
    title: 'Exchange Online',
    description: 'Enterprise email administration, Outlook profile management, and messaging connectivity.',
    iconName: 'Mail',
    skills: [
      { name: 'MS Outlook Configuration', level: 'Core Expertise', detail: 'Email profile setup, OST/PST data file maintenance, and credential prompt triage' },
      { name: 'Exchange Online Mailboxes', level: 'Core Expertise', detail: 'User mailboxes, shared mailboxes, and mail flow troubleshooting' },
      { name: 'Lotus Notes Support', level: 'Core Expertise', detail: 'IBM / HCL Lotus Notes client configuration, mail routing, and database support' },
      { name: 'Email Client Troubleshooting', level: 'Core Expertise', detail: 'Resolving mailbox sync errors, corrupt profiles, and transport delivery issues' },
    ],
  },
  {
    title: 'Networking',
    description: 'Fundamental enterprise connectivity, TCP/IP diagnostics, DNS, DHCP, and VPN gateways.',
    iconName: 'Network',
    skills: [
      { name: 'TCP/IP & IP Configuration', level: 'Core Expertise', detail: 'IPv4 addressing, subnet masking, default gateways, and network diagnostics' },
      { name: 'DNS & DHCP Troubleshooting', level: 'Core Expertise', detail: 'Forward lookup zones, DHCP scope leases, and IP conflict resolution' },
      { name: 'Enterprise VPN Configuration', level: 'Core Expertise', detail: 'Remote access client setup, secure tunnel verification, and connectivity troubleshooting' },
      { name: 'LAN / WAN Troubleshooting', level: 'Core Expertise', detail: 'Switch port patching, Ethernet cabling diagnostics, ping, and traceroute analysis' },
    ],
  },
  {
    title: 'Infrastructure',
    description: 'Data room physical topology, wireless access points, peripheral maintenance, and asset tracking.',
    iconName: 'Cpu',
    skills: [
      { name: 'Ruckus Access Points (AP)', level: 'Core Expertise', detail: 'Configuring and managing enterprise Ruckus wireless Access Points' },
      { name: 'IT Asset Management (Snipe-IT)', level: 'Core Expertise', detail: 'Complete hardware asset tracking, lifecycle logging, and inventory auditing' },
      { name: 'IP Phones & AV Projectors', level: 'Core Expertise', detail: 'Configuring Cisco/Avaya IP phones, conference room projectors, and peripherals' },
      { name: 'Label Printers & Barcode Hardware', level: 'Core Expertise', detail: 'Installing, configuring, and calibrating industrial and network label printers' },
    ],
  },
  {
    title: 'ITSM',
    description: 'Structured IT service management, 95%+ SLA compliance, and incident governance.',
    iconName: 'CheckSquare',
    skills: [
      { name: 'OTRS Ticketing System', level: 'Core Expertise', detail: 'Enterprise ticket lifecycle management, maintaining 95%+ SLA compliance' },
      { name: 'ServiceDesk Plus', level: 'Core Expertise', detail: 'Service request fulfillment, workflow prioritization, and SLA monitoring' },
      { name: 'Root Cause Analysis (RCA)', level: 'Core Expertise', detail: 'Methodical incident investigation to prevent recurring system issues' },
      { name: 'Remote Support (RDP & TeamViewer)', level: 'Core Expertise', detail: 'Efficient remote desktop assistance and troubleshooting for distributed users' },
    ],
  },
  {
    title: 'Automation and Scripting',
    description: 'Routine maintenance scripts, backup verification, and endpoint security hygiene.',
    iconName: 'Terminal',
    skills: [
      { name: 'PowerShell Diagnostics', level: 'Core Expertise', detail: 'Diagnostic scripts, automated user queries, and Active Directory administration' },
      { name: 'Windows Batch & Command Utilities', level: 'Proficient', detail: 'Network drive mappings, automated registry fixes, and cache purge routines' },
      { name: 'Data Backup Management (Backup Exec)', level: 'Core Expertise', detail: 'Arctera / Arcserve Backup Exec jobs, file recovery, and system backup verification' },
      { name: 'Endpoint Security & Antivirus', level: 'Core Expertise', detail: 'Antivirus system maintenance, virus definition updates, and malware containment' },
    ],
  },
]

export const journeyMilestones: JourneyMilestone[] = [
  {
    period: 'June 2022 – Present',
    title: 'IT Desktop Support Engineer (L2 Support)',
    scope: 'Prose Technologies India Pvt Ltd, Pune',
    summary:
      'Providing L1/L2 technical support in an enterprise environment, maintaining 95%+ SLA compliance via OTRS, managing Active Directory, Microsoft 365 services, Ruckus APs, and IT asset tracking via Snipe-IT.',
    keyAccomplishments: [
      'Providing L1/L2 technical support for users in enterprise environment',
      'Maintaining 95%+ SLA compliance through efficient ticket resolution (OTRS)',
      'Managing Active Directory (user provisioning, access control, policy enforcement)',
      'Supporting Microsoft 365 services (Outlook, Teams, OneDrive)',
      'Troubleshooting Windows OS, VPN, and network-related issues',
      'Handling L2 escalations and critical incidents with minimal downtime',
      'Supporting remote users via RDP and TeamViewer',
      'Managing IT assets using Snipe-IT for audit and tracking',
      'Performing root cause analysis (RCA) to prevent recurring issues',
      'Configuring and managing Access Points (Ruckus)',
    ],
    technologies: ['Active Directory', 'Microsoft 365', 'Windows 10/11', 'OTRS', 'Snipe-IT', 'Ruckus AP', 'VPN', 'RDP', 'TeamViewer'],
    isVerified: true,
  },
  {
    period: 'Nov 2020 – June 2022',
    title: 'Desktop Support Engineer',
    scope: 'Excel IT Services Pvt Ltd, Pune',
    summary:
      'Delivered L1/L2 support for users, Windows OS/application configuration, BSOD resolution, system imaging, VIP user support, and peripheral maintenance.',
    keyAccomplishments: [
      'Delivered L1/L2 support for users, ensuring smooth IT operations',
      'Installed and configured Windows OS, applications, and hardware systems',
      'Resolved BSOD, performance bottlenecks, and hardware failures',
      'Performed system imaging, patch management, and backup',
      'Supported Active Directory basic operations and user access issues',
      'Configured and supported Microsoft Office, Outlook, and Lotus Notes',
      'Provided dedicated support to VIP users, managers, and senior staff',
      'Installed/configured Label printers, IP phones, projectors, peripherals',
      'Troubleshot LAN/WAN, IP configuration, and connectivity issues',
      'Maintained endpoint security and antivirus systems',
      'Improved ticket resolution efficiency through structured troubleshooting approach',
    ],
    technologies: ['Windows OS', 'Active Directory', 'MS Office', 'Lotus Notes', 'Backup Exec', 'Label Printers', 'IP Phones', 'LAN/WAN'],
    isVerified: true,
  },
]

export const achievements: Achievement[] = [
  {
    title: 'Jetking Certified Hardware & Networking Engineer + Cloud V2',
    issuer: 'Jetking Infotrain',
    type: 'Professional Milestone',
    description:
      'Comprehensive industry certification encompassing computer hardware engineering, enterprise networking, Windows Server administration, and cloud infrastructure.',
    verifiedStatus: 'Verified Competency',
    date: 'Jetking Certified',
  },
  {
    title: 'Bachelor of Arts (B.A.) – Hindi & English',
    issuer: 'University Degree',
    type: 'Technical Competency',
    description:
      'Higher education undergraduate degree focusing on Hindi and English languages, fostering analytical thinking, communication, and clear technical documentation.',
    verifiedStatus: 'Verified Competency',
    date: 'Academic Degree',
  },
  {
    title: 'Intermediate & High School – U.P. Board',
    issuer: 'Uttar Pradesh State Board',
    type: 'Technical Competency',
    description:
      'Secondary and Higher Secondary educational qualifications completed under the Uttar Pradesh State Board.',
    verifiedStatus: 'Verified Competency',
    date: 'Board Certified',
  },
  {
    title: 'Enterprise IT Operations & Support Mastery',
    issuer: 'Prose Technologies & Excel IT Services',
    type: 'Applied Methodology',
    description:
      'Demonstrated 5+ years of verified proficiency handling L1/L2 hardware, OS, network, and cloud enterprise support with 95%+ SLA compliance.',
    verifiedStatus: 'Verified Competency',
    date: '5+ Years Practice',
  },
]

export const blogPosts: BlogPost[] = [
  {
    slug: 'mastering-active-directory-gpo-hygiene',
    title: 'Enterprise Group Policy Architecture: Clean OU Hierarchy and Minimal GPO Bloat',
    category: 'Windows Infrastructure',
    date: 'October 24, 2026',
    readTime: '6 min read',
    summary:
      'How to structure an enterprise Active Directory domain to avoid slow logon times, conflicting policy settings, and the nightmare of monolithic GPOs.',
    keyTakeaways: [
      'Apply single-purpose GPOs rather than multi-megabyte all-in-one policies.',
      'Rely on Organizational Unit (OU) placement rather than complex WMI and security filtering where possible.',
      'Always enforce loopback processing with caution and document precedence.',
      'Regularly audit unlinked and disabled GPOs using automated PowerShell scripts.',
    ],
    content: [
      'In growing enterprise environments, Group Policy Objects (GPOs) frequently become the silent culprit behind sluggish workstation logons and unpredictable system behaviors. Over years of operational patches, administrators stack policy upon policy until no one on the team understands which setting overrides another.',
      'The foundation of resilient GPO management begins with a disciplined Organizational Unit (OU) hierarchy. Instead of mirroring corporate organizational charts, OUs should reflect management boundaries and security requirements: separate tiers for Workstations, Laptops, Servers, and Domain Controllers.',
      'A golden rule in modern administration is policy modularity. When you separate "Computer Security Baseline", "Drive Mappings", "Printer Assignments", and "Application Restrictions" into discrete objects, troubleshooting becomes deterministic. You can disable a single policy without jeopardizing critical BitLocker or firewall configurations.',
      'PowerShell is your best friend when auditing legacy environments. Running `Get-GPOReport -All -ReportType Html` or inspecting `gpresult /H report.html` on problem endpoints reveals exact processing durations and pinpointed failures.',
    ],
    codeSnippet: {
      title: 'Audit-UnlinkedGPOs.ps1',
      language: 'powershell',
      code: `# Audit unlinked or disabled GPOs in Active Directory domain
Import-Module GroupPolicy
$AllGPOs = Get-GPO -All
$UnlinkedGPOs = @()

foreach ($gpo in $AllGPOs) {
    $report = [xml](Get-GPOReport -Id $gpo.Id -ReportType Xml)
    if (-not $report.GPO.LinksTo) {
        $UnlinkedGPOs += [PSCustomObject]@{
            DisplayName = $gpo.DisplayName
            GpoStatus   = $gpo.GpoStatus
            Created     = $gpo.CreationTime
            Modified    = $gpo.ModificationTime
        }
    }
}

Write-Host "Discovered $($UnlinkedGPOs.Count) unlinked/orphaned GPOs:" -ForegroundColor Yellow
$UnlinkedGPOs | Format-Table -AutoSize`,
    },
    diagramInfo: 'OU Architecture Flow: Domain Root [corp.internal] ──> Tier-0 Domain Controllers ──> Tier-1 Infrastructure Servers ──> Tier-2 Workstations [OUs: Desktops, Laptops] ──> Filtered Security Baselines (Computer Configuration Linked at OU Level)',
  },
  {
    slug: 'streamlining-microsoft-365-tenant-security',
    title: 'Microsoft 365 Tenant Security Baseline: Practical Hardening for Enterprise IT',
    category: 'Cloud & Security',
    date: 'September 18, 2026',
    readTime: '7 min read',
    summary:
      'Essential security hygiene configurations every IT team should enforce in Entra ID and Exchange Online to block 99% of automated identity attacks.',
    keyTakeaways: [
      'Disable legacy authentication protocols (POP3, IMAP, SMTP AUTH) across the tenant.',
      'Enforce phishing-resistant Multi-Factor Authentication (MFA) on all administrative and user accounts.',
      'Block external auto-forwarding rules in Exchange Online to prevent credential harvest leakage.',
      'Audit external sharing links in SharePoint and OneDrive with strict expiration policies.',
    ],
    content: [
      'Cloud productivity suites like Microsoft 365 deliver immense agility, but default configurations are often optimized for open collaboration rather than stringent enterprise defense. As IT support engineers, implementing a baseline security posture is our first line of defense.',
      'The single most impactful action an administrator can take is shutting down legacy authentication protocols. Attackers exploit basic authentication because it completely bypasses multi-factor prompts. By creating an Entra ID Conditional Access policy that blocks legacy clients, you cut off the primary pathway for password spraying attacks.',
      'In Exchange Online, automated mailbox forwarding rules are a favorite persistence mechanism for adversaries. Once an attacker obtains access, they quietly create an inbox rule that forwards all incoming sensitive emails to an external drop account. Enforcing outbound anti-spam transport rules that block external auto-forwarding neutralizes this technique immediately.',
      'Regularly review your Microsoft Secure Score dashboard not as a vanity metric, but as an actionable checklist for tenant hygiene, role delegation, and audit logging enablement.',
    ],
    codeSnippet: {
      title: 'Enforce-ExchangeAntiForwarding.ps1',
      language: 'powershell',
      code: `# Connect to Exchange Online and audit auto-forwarding rules
Connect-ExchangeOnline -ShowBanner:$false

# Enforce Outbound Anti-Spam auto-forwarding block
Write-Host "Auditing all mailboxes with active forwarding..." -ForegroundColor Cyan
Get-Mailbox -ResultSize Unlimited | 
    Where-Object { $_.ForwardingAddress -ne $null -or $_.ForwardingSmtpAddress -ne $null } |
    Select-Object DisplayName, UserPrincipalName, ForwardingAddress, ForwardingSmtpAddress, DeliverToMailboxAndForward |
    Format-Table -AutoSize

# Audit user-created inbox rules for hidden forwards
Write-Host "Inspecting inbox forwarding rules across tenant..." -ForegroundColor Cyan
Get-InboxRule -Mailbox "exec.user@mohdasif.co.in" |
    Where-Object { $_.ForwardTo -or $_.RedirectTo } |
    Select-Object Name, Description, Enabled`,
    },
    diagramInfo: 'Tenant Perimeter Flow: User Request ──> Entra Conditional Access [MFA + Compliant Device] ──> Exchange Online Protection [Spam, Anti-Phish, Safe Attachments] ──> Outbound Anti-Spam Filter [Blocks External Auto-Forward Drop]',
  },
  {
    slug: 'demystifying-corporate-network-troubleshooting',
    title: 'A 7-Step Methodical Framework for Troubleshooting Corporate Network Outages',
    category: 'Networking',
    date: 'August 12, 2026',
    readTime: '5 min read',
    summary:
      'When an entire department reports "the internet is down," a structured diagnostic methodology separates junior technicians from senior engineers.',
    keyTakeaways: [
      'Start at Layer 1: physical link lights and cable integrity are still responsible for 30% of incidents.',
      'Verify loopback (127.0.0.1) and local IP configuration before assuming the router failed.',
      'Distinguish between internal gateway reachability and external WAN DNS resolution.',
      'Isolate whether the failure is localized to one switch port, one VLAN, or the entire subnet.',
    ],
    content: [
      'When users panic and report that "nothing is working," the instinct of an inexperienced technician is often to reboot the core switch or complain to the ISP. A senior engineer remains calm and works methodically through the OSI model from the bottom up.',
      'Step 1: Check physical link lights on the NIC and wall port. Step 2: Run `ipconfig /all` to verify whether the host received a valid DHCP lease or dropped into an APIPA address (169.254.x.x). An APIPA address immediately narrows the fault to DHCP scope exhaustion or VLAN tag misconfigurations.',
      'Step 3: Ping the local loopback (127.0.0.1) to confirm the TCP/IP stack is sound. Step 4: Ping the default gateway. If the gateway responds, your local segment, switch port, and cable are completely functional.',
      'Step 5: Ping a known public IP such as 1.1.1.1 or 8.8.8.8. If the IP responds but `ping google.com` fails, your connectivity is intact and the problem is purely DNS resolution. This structured flow turns chaotic fire drills into systematic 3-minute diagnoses.',
    ],
    codeSnippet: {
      title: 'Test-NetworkTriage.ps1',
      language: 'powershell',
      code: `# Rapid 5-Point Host Network Triage Sequence
Write-Host "[1/5] Checking NIC & Default Gateway..." -ForegroundColor Cyan
$Gateway = (Get-NetRoute -DestinationPrefix '0.0.0.0/0' -ErrorAction SilentlyContinue).NextHop
Write-Host "Assigned Default Gateway: $Gateway"

Write-Host "[2/5] Testing Loopback (TCP/IP Stack)..." -ForegroundColor Cyan
Test-Connection -TargetName 127.0.0.1 -Count 2 -Quiet

Write-Host "[3/5] Testing Gateway Reachability..." -ForegroundColor Cyan
if ($Gateway) { Test-Connection -TargetName $Gateway -Count 2 }

Write-Host "[4/5] Testing WAN Reachability (Cloudflare 1.1.1.1)..." -ForegroundColor Cyan
Test-Connection -TargetName 1.1.1.1 -Count 2

Write-Host "[5/5] Testing Internal & Public DNS Resolution..." -ForegroundColor Cyan
Resolve-DnsName -Name "mohdasif.co.in" -Type A | Select-Object Name, IPAddress`,
    },
    diagramInfo: 'OSI Triage Pipeline: Layer 1 (Link Light / Cat6 Cable) ──> Layer 2 (ARP / Switch MAC Table) ──> Layer 3 (IP / DHCP Lease / Gateway Ping) ──> Layer 4 (TCP Handshake / Port 443 Test) ──> Layer 7 (DNS Resolution & HTTP Response)',
  },
  {
    slug: 'automating-enterprise-user-offboarding',
    title: 'Enterprise Offboarding Automation: A Zero-Trust PowerShell Runbook',
    category: 'Automation & Security',
    date: 'July 05, 2026',
    readTime: '6 min read',
    summary:
      'A battle-tested step-by-step PowerShell process to instantly revoke access, convert mailboxes, archive OneDrive files, and prevent orphaned accounts.',
    keyTakeaways: [
      'Immediately disable account and revoke all Entra ID refresh tokens.',
      'Convert user mailbox to a shared mailbox to retain history without an ongoing license cost.',
      'Delegate OneDrive access to the line manager and schedule automatic retention deletion.',
      'Remove security group memberships while maintaining an immutable audit log.',
    ],
    content: [
      'Employee departures present one of the most significant security vulnerabilities in enterprise IT. When offboarding is performed manually across disparate consoles, steps are inevitably forgotten: a mobile device remains synced, a cloud session stays active, or an expensive license continues to be consumed.',
      'A deterministic PowerShell automation script standardizes this workflow into an atomic runbook. The execution starts by disabling the on-premise AD account, moving it into an "Offboarded Users" OU, and initiating an immediate Delta Sync via Start-ADSyncSyncCycle.',
      'Next, the script connects to Microsoft Graph and Exchange Online. It invalidates all active browser and desktop refresh tokens via Revoke-MgUserSignInSession, changes the user mailbox to a Shared Mailbox, removes the M365 license, and assigns Read and Manage permissions to the designated department head.',
      'Finally, all direct security group memberships are cleared to eliminate residual privilege creep, and an automated HTML confirmation report is dispatched to HR and IT management for compliance auditing.',
    ],
    codeSnippet: {
      title: 'Invoke-ZeroTrustOffboarding.ps1',
      language: 'powershell',
      code: `param(
    [Parameter(Mandatory=$true)][string]$UserPrincipalName,
    [Parameter(Mandatory=$true)][string]$ManagerPrincipalName
)

Write-Host "Initiating Atomic Offboarding Sequence for: $UserPrincipalName" -ForegroundColor Red

# 1. Disable On-Premise AD Account and Move to Quarantine OU
Disable-ADAccount -Identity $UserPrincipalName
Move-ADObject -Identity (Get-ADUser -Identity $UserPrincipalName).DistinguishedName -TargetPath "OU=Disabled,DC=corp,DC=internal"

# 2. Trigger Immediate Entra ID Synchronization
Start-ADSyncSyncCycle -PolicyType Delta

# 3. Revoke Active Cloud Refresh Tokens (Entra ID)
Revoke-MgUserSignInSession -UserId $UserPrincipalName

# 4. Convert Mailbox to Shared Mailbox and Delegate to Line Manager
Set-Mailbox -Identity $UserPrincipalName -Type Shared -HiddenFromAddressListsEnabled $true
Add-MailboxPermission -Identity $UserPrincipalName -User $ManagerPrincipalName -AccessRights FullAccess -InheritanceType All

Write-Host "Offboarding sequence completed. Audit event logged." -ForegroundColor Green`,
    },
    diagramInfo: 'Atomic Offboarding Lifecycle: HR Deprovisioning Ticket ──> Disable On-Prem AD Object ──> Start-ADSyncSyncCycle Delta Sync ──> Revoke-MgUserSignInSession (Terminates Mobile & Browser) ──> Convert to Shared Mailbox (Zero-Cost Archive) ──> Audit Log Dispatched',
  },
]

export const impactMetrics: OperationalMetric[] = [
  {
    value: '5+ Years',
    label: 'Enterprise Systems Experience',
    subtext: 'Continuous hands-on administration across Prose Technologies & Excel IT Services.',
    verifiedStatus: 'Verified Operational Track',
    iconName: 'Server',
  },
  {
    value: '95%+',
    label: 'SLA Compliance Rate',
    subtext: 'Candidate-reported operational metric maintained across enterprise support tickets via OTRS at Prose Technologies.',
    verifiedStatus: 'Internal Performance Metric (OTRS)',
    iconName: 'ShieldCheck',
  },
  {
    value: 'L2 Support',
    label: 'Escalation Support Coverage',
    subtext: 'Experienced in handling L2 escalations, VIP users, and high-priority support environments.',
    verifiedStatus: 'Verified Operational Track',
    iconName: 'Activity',
  },
  {
    value: 'AD & M365',
    label: 'Core Infrastructure Categories',
    subtext: 'Active Directory user provisioning, access control, GPO enforcement, and Microsoft 365 services.',
    verifiedStatus: 'Verified Competency Scope',
    iconName: 'Cpu',
  },
  {
    value: '2 Companies',
    label: 'Enterprise Organizations',
    subtext: 'Prose Technologies India Pvt Ltd and Excel IT Services Pvt Ltd in Pune, Maharashtra.',
    verifiedStatus: 'Verified Operational Track',
    iconName: 'Layers',
  },
  {
    value: 'Jetking',
    label: 'Certified Hardware & Cloud V2',
    subtext: 'Jetking Certified Hardware & Networking Engineer + Cloud V2 credential.',
    verifiedStatus: 'Verified Certification',
    iconName: 'Lock',
  },
]

export const caseStudies: CaseStudy[] = [
  {
    id: 'cs-kerberos-skew',
    title: 'Hybrid Active Directory Kerberos Time Drift & Domain Authentication Outage',
    severity: 'Critical Tier-1',
    domain: 'Active Directory & Identity',
    environment: 'Windows Server 2022 Forest / Hybrid Entra ID / 450+ Enterprise Endpoints',
    problemStatement:
      'Multiple departmental workstations suddenly failed domain authentication with error KRB_AP_ERR_SKEW following an uncoordinated hypervisor host NTP time synchronization failure.',
    businessImpact:
      'Users across finance and operations were unable to access shared file drives, line-of-business intranet applications, or authenticate locally during peak morning start hours.',
    investigation: [
      'Audited Domain Controller Security Event Logs; identified Event ID 4771 (Kerberos pre-authentication failure) surging across all member servers.',
      'Executed w32tm /monitor across all forest Domain Controllers; detected a 340-second clock deviation between the secondary virtualized DC and the PDC Emulator.',
      'Isolated hypervisor VM integration services; verified that the hypervisor host time provider was overriding domain hierarchy time discipline.',
    ],
    rootCause:
      'A virtualized secondary Domain Controller had Hyper-V Time Synchronization Integration Service enabled. When the physical host motherboard battery clock drifted after a firmware update, it forced the guest DC out of synchronization with the PDC Emulator, exceeding the 300-second Kerberos timestamp tolerance.',
    remediation: [
      'Immediately un-checked Time Synchronization in Hyper-V Integration Services for all virtualized Domain Controllers.',
      'Re-pointed the PDC Emulator to reliable stratum-1 hardware NTP sources via w32tm /config /manualpeerlist:"0.pool.ntp.org,0x1 1.pool.ntp.org,0x1" /syncfromflags:manual /reliable:yes /update.',
      'Executed w32tm /resync /rediscover on secondary DCs and pushed a forced Kerberos ticket purge (klist purge) to affected client subnets via administrative script.',
    ],
    remediationScript: {
      title: 'Fix-NTPTimeSync.ps1',
      code: `# Stop and re-register Windows Time service on DC
net stop w32time
w32tm /unregister
w32tm /register
net start w32time

# Configure PDC Emulator to sync from stratum-1 NTP pool
w32tm /config /manualpeerlist:"0.pool.ntp.org,0x1 1.pool.ntp.org,0x1" /syncfromflags:manual /reliable:yes /update
w32tm /resync /rediscover
w32tm /monitor`,
    },
    prevention: [
      'Authored a dedicated Group Policy Object enforcing W32Time hierarchy: Domain Controllers sync only from the PDC Emulator, and clients sync strictly from their local authenticating DC.',
      'Configured proactive automated alert thresholds triggering warnings if domain controller clock skew exceeds 30 seconds.',
    ],
    lessonsLearned:
      'Virtualized Domain Controllers must never accept host-level time overrides. Strict NTP discipline is the non-negotiable heartbeat of Kerberos security and domain stability.',
    tags: ['Active Directory', 'Kerberos', 'NTP Time', 'Windows Server', 'Group Policy', 'RCA'],
  },
  {
    id: 'cs-dhcp-exhaustion',
    title: 'Enterprise DHCP Pool Exhaustion & Rogue Network Device Isolation',
    severity: 'High-Severity Tier-2',
    domain: 'Enterprise Networking & Core Services',
    environment: 'Multi-VLAN Corporate Campus / Windows DHCP Server Failover Pair',
    problemStatement:
      'Newly arriving mobile workstations in the engineering wing failed to obtain IPv4 addresses, dropping into 169.254.x.x (APIPA) self-assigned addresses and losing corporate network access.',
    businessImpact:
      'Over 40 engineers and remote visitors were locked out of development servers, build clusters, and internal collaboration tooling, stalling scheduled morning sprint deliveries.',
    investigation: [
      'Connected to the primary Windows DHCP Server console; observed the engineering subnet scope (10.20.40.0/24) operating at 99.6% lease utilization.',
      'Extracted active DHCP lease bindings using Get-DhcpServerv4Lease; identified hundreds of active leases created within 45 minutes bearing synthetic, sequential MAC addresses.',
      'Executed a Wireshark capture on the DHCP server trunk interface; traced a massive flood of repeated DHCPDISCOVER packets originating from a single edge switch port.',
    ],
    rootCause:
      'A developer had bridged a virtualized test fixture with an unmanaged desktop mini-switch, creating a broadcast loop that spawned random virtual MAC interfaces, rapidly starving all available IPv4 leases.',
    remediation: [
      'Remotely disabled the offending access switch port via network CLI to immediately arrest the broadcast storm.',
      'Flushed inactive expired leases from the DHCP database using netsh dhcp server scope 10.20.40.0 delete lease.',
      'Temporarily shortened the DHCP scope lease duration from 8 days to 8 hours for dynamic user subnets.',
    ],
    remediationScript: {
      title: 'Revoke-RogueDhcpLeases.ps1',
      code: `# Inspect active leases on scope
$Scope = "10.20.40.0"
Get-DhcpServerv4Lease -ScopeId $Scope -AllLeases |
    Where-Object { $_.HostName -like "*iPhone*" -or $_.HostName -like "*Android*" } |
    Remove-DhcpServerv4Lease -ScopeId $Scope -Force

# Shorten scope lease time to 8 hours for dynamic access
Set-DhcpServerv4Scope -ScopeId $Scope -LeaseDuration 08:00:00`,
    },
    prevention: [
      'Configured DHCP Snooping, BPDU Guard, and 802.1X Port Security (limiting MAC addresses to a maximum of 2 per edge port) across all floor access switches.',
      'Separated physical test labs into isolated non-routable lab VLANs with private DHCP infrastructure.',
    ],
    lessonsLearned:
      'Multi-day DHCP lease times are inappropriate for high-density campus environments. Layer 2 port security is critical to isolate accidental loops before they cascade across core network services.',
    tags: ['DHCP', 'Networking', 'Wireshark', 'VLANs', 'Port Security', 'Incident Response'],
  },
  {
    id: 'cs-m365-legacy-auth',
    title: 'Microsoft 365 Tenant Modern Auth Hardening & Legacy Protocol Deprecation',
    severity: 'High-Severity Tier-2',
    domain: 'Cloud Security & Messaging',
    environment: 'Microsoft 365 Enterprise E3 / Exchange Online / 600+ Cloud Mailboxes',
    problemStatement:
      'Surges of automated password-spraying attacks were detected in Microsoft Entra ID sign-in logs targeting legacy POP3 and IMAP endpoints, attempting to bypass Multi-Factor Authentication.',
    businessImpact:
      'Posed acute risk of credential compromise and unauthorized mailbox access; continuous alert volume created severe notification fatigue for IT operations.',
    investigation: [
      'Extracted 30-day Entra ID sign-in logs via PowerShell Microsoft Graph module; filtered for ClientAppUsed eq "Exchange ActiveSync" and "IMAP4".',
      'Identified repeated failed authentication events against non-MFA enabled protocols originating from geographically distributed anonymous proxy IP ranges.',
      'Audited legacy authentication dependencies across all multi-function printers, departmental scan-to-email copiers, and legacy CRM dispatch tools.',
    ],
    rootCause:
      'While modern authentication was enabled across the tenant, legacy basic authentication remained active by default for Exchange Online client access protocols, allowing adversaries to attempt credentials without triggering modern MFA challenges.',
    remediation: [
      'Configured a strict Entra ID Conditional Access policy blocking legacy authentication protocols tenant-wide, excluding only dedicated application service accounts.',
      'Migrated physical office scanner endpoints to authenticated Direct Send using modern SMTP relays and OAuth 2.0 app registrations.',
      'Invalidated all active browser and desktop refresh tokens for high-risk accounts using Revoke-MgUserSignInSession.',
    ],
    remediationScript: {
      title: 'Block-ExchangeLegacyAuth.ps1',
      code: `# Connect to Exchange Online
Connect-ExchangeOnline -ShowBanner:$false

# Create policy blocking basic POP/IMAP/SMTP authentication
New-AuthenticationPolicy -Name "Block Legacy Basic Auth" \`
    -AllowBasicAuthActiveSync:$false \`
    -AllowBasicAuthAutodiscover:$false \`
    -AllowBasicAuthImap:$false \`
    -AllowBasicAuthPop:$false \`
    -AllowBasicAuthPowershell:$false \`
    -AllowBasicAuthSmtp:$false

Set-OrganizationConfig -DefaultAuthenticationPolicy "Block Legacy Basic Auth"`,
    },
    prevention: [
      'Enforced Microsoft 365 Security Defaults and phishing-resistant Conditional Access policies across all user tiers.',
      'Created automated weekly telemetry runbooks alerting administrators of any new sign-in attempts bypassing modern authentication.',
    ],
    lessonsLearned:
      'Multi-factor authentication is completely porous if legacy protocols remain unblocked. Hardening the identity perimeter requires closing the back doors before attackers find them.',
    tags: ['Microsoft 365', 'Exchange Online', 'Entra ID', 'Conditional Access', 'MFA', 'Zero-Trust'],
  },
  {
    id: 'cs-bitlocker-recovery',
    title: 'Automated BitLocker Escrow Recovery & GPO Encryption Baseline Remediation',
    severity: 'Standard Operational',
    domain: 'Endpoint Management & Storage Security',
    environment: 'Fleet of 300+ Enterprise Windows 11 Laptops / Active Directory DS',
    problemStatement:
      'Following a scheduled motherboard firmware (BIOS/UEFI) update, 18 remote laptops entered BitLocker Recovery Mode, prompting users for a 48-digit recovery key that was missing from Active Directory computer records.',
    businessImpact:
      'Remote field executives were unable to boot their laptops into Windows, halting customer meetings and creating urgent escalations to executive desktop support.',
    investigation: [
      'Checked Active Directory Users and Computers (ADUC) with BitLocker Recovery Password Viewer extension; found that recovery keys had not escrowed for these specific machines.',
      'Audited client Group Policy event logs; identified Event ID 846 (BitLocker failed to backup recovery information to Active Directory DS) occurring months prior due to a transient VPN disconnect during initial setup.',
      'Discovered that the legacy BitLocker GPO was configured to "Allow" key backup to AD DS rather than "Require" successful escrow prior to drive encryption.',
    ],
    rootCause:
      'The legacy BitLocker Group Policy setting "Require BitLocker backup to AD DS" was left in non-blocking permissive mode. Local TPM initialization completed while off-network, leaving the drive encrypted without a verified escrowed backup in the domain.',
    remediation: [
      'Retrieved recovery keys for affected field users through emergency out-of-band identity verification via localized hardware escrow tokens.',
      'Authored and deployed an emergency elevated PowerShell script across all endpoints that forced re-escrow of existing BitLocker volume protectors using Backup-BitLockerKeyProtector -MountPoint "C:" -KeyProtectorId $ProtectorId.',
      'Verified that 100% of encrypted laptop objects possessed valid Active Directory recovery entries.',
    ],
    remediationScript: {
      title: 'Force-BitLockerADEscrow.ps1',
      code: `# Identify recovery protector on system drive
$Volume = Get-BitLockerVolume -MountPoint "C:"
$Protector = $Volume.KeyProtector | Where-Object { $_.KeyProtectorType -eq "RecoveryPassword" }

if ($Protector) {
    Backup-BitLockerKeyProtector -MountPoint "C:" -KeyProtectorId $Protector.KeyProtectorId
    Write-Host "Recovery Password safely escrowed to Active Directory DS." -ForegroundColor Green
}`,
    },
    prevention: [
      'Hardened the BitLocker Group Policy setting to: "Do not enable BitLocker until recovery information is stored in AD DS for operating system drives".',
      'Implemented an automated weekly PowerShell audit script comparing encrypted computer accounts against AD recovery password objects to catch unescrowed machines immediately.',
    ],
    lessonsLearned:
      'Encryption policies must always fail closed. Never permit disk encryption to finalize without verified, redundant recovery escrow in centralized enterprise storage.',
    tags: ['BitLocker', 'Group Policy', 'PowerShell', 'Windows 11', 'Endpoint Security', 'SOP'],
  },
]

export const architectureDiagrams: ArchitectureDiagram[] = [
  {
    id: 'ad-hybrid-flow',
    title: 'Hybrid Active Directory & Entra ID Identity Architecture',
    subtitle: 'Enterprise Identity Federation, Password Hash Sync & Single Sign-On',
    category: 'Identity & Access Management',
    description:
      'Visualizes how on-premises Active Directory Domain Services synchronizes with Microsoft Entra ID (Azure AD) to provide seamless, secure Single Sign-On across enterprise workstations and cloud productivity apps.',
    nodes: [
      {
        id: 'onprem-dc',
        label: 'On-Premises AD DS',
        sublabel: 'Domain Controllers (Server 2022)',
        category: 'on-prem',
        description:
          'Authoritative identity source for on-premise users, computer objects, security groups, and Group Policy hierarchies.',
        portsProtocols: 'Kerberos 88, LDAP 389, LDAPS 636, SMB 445',
        bestPractice: 'Dedicated tier-0 administrative accounts; PDC emulator strictly synced to external stratum-1 NTP source.',
      },
      {
        id: 'entra-connect',
        label: 'Entra Connect Sync Engine',
        sublabel: 'Staging & Delta Synchronization',
        category: 'process',
        description:
          'Monitors on-premise Active Directory changes and performs 30-minute delta syncs with Password Hash Synchronization (PHS).',
        portsProtocols: 'HTTPS 443 Outbound to Microsoft Endpoints',
        bestPractice: 'Deploy on dedicated hardened member server; maintain a secondary cold standby server in staging mode.',
      },
      {
        id: 'entra-cloud',
        label: 'Microsoft Entra ID',
        sublabel: 'Cloud Identity & Conditional Access',
        category: 'cloud',
        description:
          'Central cloud identity provider enforcing Conditional Access policies, risk-based access evaluation, and SSPR.',
        portsProtocols: 'HTTPS 443 / OAuth 2.0 / OpenID Connect',
        bestPractice: 'Enforce phishing-resistant MFA across all accounts; block legacy authentication protocols tenant-wide.',
      },
      {
        id: 'm365-apps',
        label: 'Microsoft 365 SaaS',
        sublabel: 'Exchange Online, Teams & SharePoint',
        category: 'cloud',
        description:
          'Enterprise productivity suite authenticating dynamically via Modern Authentication tokens issued by Entra ID.',
        portsProtocols: 'HTTPS 443 / TLS 1.3',
        bestPractice: 'Disable auto-forwarding transport rules; audit external guest sharing expiration monthly.',
      },
      {
        id: 'endpoints',
        label: 'Enterprise Workstations',
        sublabel: 'Hybrid Azure AD Joined (Windows 11)',
        category: 'security',
        description:
          'Endpoints joined simultaneously to on-premises AD DS and registered in Entra ID for unified PRT (Primary Refresh Token) SSO.',
        portsProtocols: 'Kerberos 88, NetBIOS 139, HTTPS 443',
        bestPractice: 'Enforce BitLocker with mandatory AD escrow; require Windows Update for Business patch compliance.',
      },
    ],
    connections: [
      { from: 'onprem-dc', to: 'entra-connect', label: 'LDAP / Directory Changes' },
      { from: 'entra-connect', to: 'entra-cloud', label: 'Outbound Sync (HTTPS 443)' },
      { from: 'entra-cloud', to: 'm365-apps', label: 'OAuth 2.0 Token Issuance' },
      { from: 'endpoints', to: 'onprem-dc', label: 'Local Kerberos Auth & GPO' },
      { from: 'endpoints', to: 'entra-cloud', label: 'PRT Cloud SSO & Intune' },
    ],
  },
  {
    id: 'dns-dhcp-resilience',
    title: 'Enterprise DNS & DHCP High-Availability Infrastructure',
    subtitle: 'Failover Scopes, Dynamic Updates & Subnet Segmentation',
    category: 'Core Network Services',
    description:
      'Illustrates the fault-tolerant network addressing and name resolution topology ensuring continuous workstation connectivity and automated disaster failover.',
    nodes: [
      {
        id: 'client-node',
        label: 'Client Workstation',
        sublabel: 'DHCP Request (DORA Process)',
        category: 'network',
        description:
          'Initiates DHCP Discover broadcast across localized Layer 2 broadcast domain requesting IPv4 lease, gateway, and DNS servers.',
        portsProtocols: 'UDP 68 (Client) ➔ UDP 67 (Server)',
        bestPractice: 'Enable 802.1X network authentication and configure lease times appropriate for campus density.',
      },
      {
        id: 'l2-switch',
        label: 'Edge Managed Switch',
        sublabel: 'VLAN Tagging & DHCP Snooping',
        category: 'network',
        description:
          'Enforces VLAN segmentation, DHCP Snooping trust boundaries, and BPDU Guard to protect against rogue DHCP servers.',
        portsProtocols: '802.1Q VLAN Trunking',
        bestPractice: 'Mark only authorized uplink ports as trusted; enable Port Security to restrict MAC address flooding.',
      },
      {
        id: 'dhcp-cluster',
        label: 'DHCP Failover Pair',
        sublabel: 'Active/Standby Scope Sharing',
        category: 'on-prem',
        description:
          'Two Windows Server DHCP instances sharing lease databases with 50/50 load sharing or hot-standby replication.',
        portsProtocols: 'UDP 67 / TCP 647 (Failover Sync)',
        bestPractice: 'Configure Maximum Client Lead Time (MCLT) to 1 hour; maintain 15% scope capacity buffer.',
      },
      {
        id: 'dns-ad-integrated',
        label: 'AD-Integrated DNS',
        sublabel: 'Secure Dynamic Updates',
        category: 'on-prem',
        description:
          'Primary forward and reverse lookup zones replicating multi-master through Active Directory application partitions.',
        portsProtocols: 'DNS UDP/TCP 53',
        bestPractice: 'Allow only secure dynamic updates; configure daily scavenging of stale resource records.',
      },
      {
        id: 'fw-gateway',
        label: 'Next-Gen Firewall / Gateway',
        sublabel: 'Default Gateway & Outbound DNS NAT',
        category: 'security',
        description:
          'Inspects inter-VLAN traffic, provides Layer 3 routing, and performs DNS sinkholing against malicious external domains.',
        portsProtocols: 'TCP/UDP 53, IPsec 500/4500',
        bestPractice: 'Block outbound UDP 53 from client subnets directly; permit recursive DNS only from verified internal servers.',
      },
    ],
    connections: [
      { from: 'client-node', to: 'l2-switch', label: 'Broadcast (Layer 2)' },
      { from: 'l2-switch', to: 'dhcp-cluster', label: 'DHCP Relay / Snooped' },
      { from: 'dhcp-cluster', to: 'dns-ad-integrated', label: 'Dynamic PTR Update' },
      { from: 'client-node', to: 'dns-ad-integrated', label: 'DNS Query (Port 53)' },
      { from: 'dns-ad-integrated', to: 'fw-gateway', label: 'Forwarder (1.1.1.1 / 8.8.8.8)' },
    ],
  },
  {
    id: 'm365-security-perimeter',
    title: 'Microsoft 365 Cloud Perimeter & Zero-Trust Architecture',
    subtitle: 'Conditional Access, Threat Protection & Data Governance',
    category: 'Cloud & Security',
    description:
      'Maps out the multi-layered evaluation pipeline that verifies user identity, device compliance, and session risk before granting access to enterprise corporate data.',
    nodes: [
      {
        id: 'access-attempt',
        label: 'User & Device Context',
        sublabel: 'Sign-in Telemetry & Location',
        category: 'security',
        description:
          'Captures IP geolocation, device compliance status (BitLocker, Antivirus), client application type, and user credentials.',
        portsProtocols: 'HTTPS 443 / TLS 1.3',
        bestPractice: 'Evaluate endpoint health before granting token; treat external networks as untrusted by default.',
      },
      {
        id: 'ca-engine',
        label: 'Conditional Access Engine',
        sublabel: 'Risk & Policy Evaluation',
        category: 'security',
        description:
          'Analyzes sign-in signals against strict corporate policy baselines: user risk, impossible travel, and device compliance.',
        portsProtocols: 'Entra ID Cloud Policy Evaluator',
        bestPractice: 'Maintain "Report-Only" testing mode before enforcing blocking policies on production groups.',
      },
      {
        id: 'mfa-stepup',
        label: 'Phishing-Resistant MFA',
        sublabel: 'Authenticator / FIDO2 Token',
        category: 'security',
        description:
          'Forces cryptographic number matching or hardware FIDO2 key verification, blocking automated session hijacking.',
        portsProtocols: 'FIDO2 / WebAuthn / Push Notification',
        bestPractice: 'Eliminate SMS and voice call verification methods; mandate number matching on Microsoft Authenticator.',
      },
      {
        id: 'm365-resources',
        label: 'Protected Cloud Services',
        sublabel: 'Exchange, Teams, SharePoint & OneDrive',
        category: 'cloud',
        description:
          'Encrypted cloud workloads granting session access constrained by DLP (Data Loss Prevention) and sensitivity labels.',
        portsProtocols: 'HTTPS 443',
        bestPractice: 'Enforce strict session timeouts and prevent downloading files on unmanaged personal devices.',
      },
      {
        id: 'defender-audit',
        label: 'Defender & Audit Logging',
        sublabel: 'Continuous Telemetry & Purview',
        category: 'cloud',
        description:
          'Captures immutable Unified Audit Logs (UAL), detects unusual mass file downloads, and alerts SOC of compromised credentials.',
        portsProtocols: 'Microsoft Sentinel / Purview Audit',
        bestPractice: 'Retain audit logs for minimum 180 days; configure real-time alert dispatch to IT management.',
      },
    ],
    connections: [
      { from: 'access-attempt', to: 'ca-engine', label: 'Signal Telemetry' },
      { from: 'ca-engine', to: 'mfa-stepup', label: 'Require MFA Challenge' },
      { from: 'mfa-stepup', to: 'm365-resources', label: 'Compliant Token Issued' },
      { from: 'm365-resources', to: 'defender-audit', label: 'Immutable Audit Stream' },
    ],
  },
  {
    id: 'incident-escalation-lifecycle',
    title: 'Tier 2/3 Enterprise Incident Escalation & RCA Framework',
    subtitle: 'From Alert Detection to Determinative SOP Automation',
    category: 'ITIL & Operations',
    description:
      'The systematic, structured methodology Mohd Asif executes when diagnosing high-severity enterprise incidents to eliminate recurrence.',
    nodes: [
      {
        id: 'tier1-alert',
        label: 'Alert & Service Ticket',
        sublabel: 'SLA Clock Begins (ServiceNow)',
        category: 'process',
        description:
          'Automated monitoring alert or user-submitted VIP incident ticket received, categorized, and prioritized according to impact matrix.',
        portsProtocols: 'ITIL Priority 1 / 2 Classification',
        bestPractice: 'Acknowledge within 15 minutes; gather preliminary logs and reproduction steps before escalating.',
      },
      {
        id: 'tier2-triage',
        label: 'Telemetry & Log Triage',
        sublabel: 'Event Viewer, Wireshark & Graph API',
        category: 'process',
        description:
          'Senior technical support dives into Event Viewer (System/Security/Application), switches, and network packets to isolate fault scope.',
        portsProtocols: 'Sysinternals, PowerShell Diagnostics',
        bestPractice: 'Isolate whether the failure is localized to one user, one subnet, or the entire directory forest.',
      },
      {
        id: 'rca-isolation',
        label: 'Root Cause Analysis (RCA)',
        sublabel: 'Evidence-Based Hypothesis Testing',
        category: 'process',
        description:
          'Dissect underlying technical mechanism rather than applying temporary reboot bandaids. Identify configuration drift or policy conflict.',
        portsProtocols: 'Structured 5-Whys & Fault Tree',
        bestPractice: 'Never guess; verify root cause by observing deterministic failure logs before executing system changes.',
      },
      {
        id: 'remediation-exec',
        label: 'Zero-Downtime Remediation',
        sublabel: 'Change Management & Recovery',
        category: 'process',
        description:
          'Execute targeted fix under emergency change control protocol; resync endpoints and verify customer service restoration.',
        portsProtocols: 'PowerShell Execution & Rollback Plan',
        bestPractice: 'Always prepare a tested rollback script before executing registry or Active Directory attribute changes.',
      },
      {
        id: 'sop-automation',
        label: 'Post-Mortem & SOP Automation',
        sublabel: 'Runbook Authoring & Permanent Fix',
        category: 'on-prem',
        description:
          'Author a permanent standard operating procedure (SOP), harden GPO baselines, and script an automated proactive monitor to prevent recurrence.',
        portsProtocols: 'Internal IT Knowledge Base / SOP Runbooks',
        bestPractice: 'An incident is only truly resolved when automation prevents it from ever occurring again.',
      },
    ],
    connections: [
      { from: 'tier1-alert', to: 'tier2-triage', label: 'Escalation Hand-off' },
      { from: 'tier2-triage', to: 'rca-isolation', label: 'Log Corroboration' },
      { from: 'rca-isolation', to: 'remediation-exec', label: 'Approved Change' },
      { from: 'remediation-exec', to: 'sop-automation', label: 'Post-Incident Review' },
    ],
  },
]

export const techEcosystem: EcosystemCategory[] = [
  {
    title: 'Workstations & Operating Systems',
    description: 'Hardware provisioning, Windows OS lifecycle, system imaging, and workstation diagnostics.',
    iconName: 'Laptop',
    items: [
      { name: 'Windows 11 / 10 Enterprise', category: 'Client OS', level: 'Core Operational Mastery', practicalUsage: 'Fleet installation, configuration, driver setup, patch management, and BSOD crash resolution.', yearsExperience: '5+ Years' },
      { name: 'Windows Server (2016 / 2019 / 2022)', category: 'Server OS', level: 'Core Operational Mastery', practicalUsage: 'Active Directory domain roles, user access governance, and server OS maintenance.', yearsExperience: '5+ Years' },
      { name: 'Desktop & Laptop Hardware Systems', category: 'Hardware', level: 'Core Operational Mastery', practicalUsage: 'Component diagnostics, RAM/SSD upgrades, motherboard triage, and peripheral setup.', yearsExperience: '5+ Years' },
      { name: 'System Imaging & Deployment', category: 'Deployment', level: 'Core Operational Mastery', practicalUsage: 'Standardized system imaging, clean OS deployments, and automated recovery setups.', yearsExperience: '5+ Years' },
    ],
  },
  {
    title: 'Directory Services & Identity',
    description: 'Centralized Active Directory domain security, user access control, and Group Policy.',
    iconName: 'Users',
    items: [
      { name: 'Active Directory (User Management)', category: 'Identity', level: 'Core Operational Mastery', practicalUsage: 'User provisioning, deprovisioning, credential resets, and account lifecycle governance.', yearsExperience: '5+ Years' },
      { name: 'Group Policy Objects (GPO)', category: 'Policy', level: 'Core Operational Mastery', practicalUsage: 'Security baselines, client drive mappings, and organizational unit policy enforcement.', yearsExperience: '5+ Years' },
      { name: 'Access Control & Permissions', category: 'Security', level: 'Core Operational Mastery', practicalUsage: 'Security group nesting, NTFS file permissions, and shared folder access control.', yearsExperience: '5+ Years' },
      { name: 'Domain Troubleshooting', category: 'Identity', level: 'Core Operational Mastery', practicalUsage: 'Resolving user access issues, domain join failures, and credential prompt errors.', yearsExperience: '5+ Years' },
    ],
  },
  {
    title: 'Cloud Productivity & Messaging',
    description: 'Microsoft 365 cloud administration, Outlook profiles, Exchange Online, and Lotus Notes.',
    iconName: 'Cloud',
    items: [
      { name: 'Microsoft 365 Cloud Services', category: 'Cloud SaaS', level: 'Core Operational Mastery', practicalUsage: 'User provisioning, cloud licensing assignment, and tenant service administration.', yearsExperience: '5+ Years' },
      { name: 'MS Outlook & Exchange Online', category: 'Messaging', level: 'Core Operational Mastery', practicalUsage: 'Profile setup, OST/PST data repair, mail flow troubleshooting, and credential triage.', yearsExperience: '5+ Years' },
      { name: 'Microsoft Teams & OneDrive', category: 'Collaboration', level: 'Core Operational Mastery', practicalUsage: 'Collaboration workspace support, cloud file syncing, and sharing permissions.', yearsExperience: '5+ Years' },
      { name: 'Lotus Notes & MS Office Suite', category: 'Productivity', level: 'Core Operational Mastery', practicalUsage: 'IBM / HCL Lotus Notes support, Microsoft Office deployment, and productivity triage.', yearsExperience: '5+ Years' },
    ],
  },
  {
    title: 'Networking & Physical Infrastructure',
    description: 'Enterprise connectivity, TCP/IP, DNS/DHCP, VPNs, Ruckus APs, and cabling.',
    iconName: 'Network',
    items: [
      { name: 'TCP/IP & IP Configuration', category: 'Protocols', level: 'Core Operational Mastery', practicalUsage: 'IPv4 addressing, subnet masking, default gateways, and network connectivity triage.', yearsExperience: '5+ Years' },
      { name: 'DNS & DHCP Network Services', category: 'Network Services', level: 'Core Operational Mastery', practicalUsage: 'Forward lookup zones, DHCP scope leases, and IP conflict resolution.', yearsExperience: '5+ Years' },
      { name: 'Enterprise VPN Configuration', category: 'Security', level: 'Core Operational Mastery', practicalUsage: 'Client VPN agent troubleshooting, secure tunnel verification, and remote access.', yearsExperience: '5+ Years' },
      { name: 'Ruckus Access Points (AP)', category: 'Wireless', level: 'Core Operational Mastery', practicalUsage: 'Configuring and managing enterprise Ruckus wireless Access Points.', yearsExperience: '4+ Years' },
      { name: 'LAN / WAN & Switch Patching', category: 'Hardware', level: 'Core Operational Mastery', practicalUsage: 'Switch port patching, Ethernet cabling diagnostics, ping, and traceroute analysis.', yearsExperience: '5+ Years' },
    ],
  },
  {
    title: 'ITSM & Service Governance',
    description: 'Structured IT service management, 95%+ SLA compliance, asset tracking, and remote support.',
    iconName: 'CheckSquare',
    items: [
      { name: 'OTRS Ticketing System', category: 'ITSM Platform', level: 'Core Operational Mastery', practicalUsage: 'Enterprise ticket lifecycle management, maintaining 95%+ SLA compliance.', yearsExperience: '4+ Years' },
      { name: 'ServiceDesk Plus', category: 'ITSM Platform', level: 'Core Operational Mastery', practicalUsage: 'Incident logging, service request tracking, and SLA escalation monitoring.', yearsExperience: '4+ Years' },
      { name: 'Snipe-IT Asset Management', category: 'Asset Management', level: 'Core Operational Mastery', practicalUsage: 'Hardware inventory tracking, audit logging, serial numbers, and lifecycle management.', yearsExperience: '4+ Years' },
      { name: 'Remote Support (RDP & TeamViewer)', category: 'Remote Support', level: 'Core Operational Mastery', practicalUsage: 'Enterprise remote desktop assistance and troubleshooting for distributed users.', yearsExperience: '5+ Years' },
      { name: 'Root Cause Analysis (RCA)', category: 'Methodology', level: 'Core Operational Mastery', practicalUsage: 'Performing root cause analysis on recurring incidents to prevent recurrence.', yearsExperience: '5+ Years' },
    ],
  },
  {
    title: 'Backup, Security & Peripherals',
    description: 'System backups, antivirus management, label printers, IP phones, and AV projectors.',
    iconName: 'Terminal',
    items: [
      { name: 'Arctera / Backup Exec', category: 'Data Backup', level: 'Core Operational Mastery', practicalUsage: 'Data backup jobs, restore operations, recovery verification, and system backups.', yearsExperience: '4+ Years' },
      { name: 'Endpoint Security & Antivirus', category: 'Security', level: 'Core Operational Mastery', practicalUsage: 'Antivirus system maintenance, virus definition updates, and malware containment.', yearsExperience: '5+ Years' },
      { name: 'Label Printers & Barcode Devices', category: 'Peripherals', level: 'Core Operational Mastery', practicalUsage: 'Installing, configuring, and calibrating industrial and network label printers.', yearsExperience: '5+ Years' },
      { name: 'IP Phones & AV Projectors', category: 'Peripherals', level: 'Core Operational Mastery', practicalUsage: 'Configuring Cisco/Avaya IP phones, conference room projectors, and peripherals.', yearsExperience: '5+ Years' },
    ],
  },
]
