/* NETLab — Shared Cisco IOS command-abbreviation pattern library.
   Ported 1:1 from public/scripts/cisco-patterns.js. Every lab page imports this
   instead of duplicating the regex builders, so a single fix or a new command
   added here is immediately available to every lab. */

// abbr(word, minLen) builds the regex fragment that accepts any real Cisco-style
// prefix of `word`, from `minLen` characters up to the full word — e.g.
// abbr('enable',2) -> "en(a(b(l(e)?)?)?)?" which matches en/ena/enab/enabl/enable.
export function abbr(word: string, minLen?: number): string {
  minLen = minLen == null ? 1 : minLen;
  let tail = '';
  for (let i = word.length - 1; i >= minLen; i--) {
    tail = '(' + word[i] + tail + ')?';
  }
  return word.slice(0, minLen) + tail;
}

export function escDots(s: string): string {
  return s.replace(/\./g, '\\.');
}

/** Escapes a VLAN list ("10,20" / "10-20" / "10,20,99") for use inside a regex
 *  and lets the student put spaces around the separators, which IOS tolerates. */
export function escVlanList(list: string): string {
  return list
    .split(/\s*,\s*/)
    .map((part) => part.split(/\s*-\s*/).join('\\s*-\\s*'))
    .join('\\s*,\\s*');
}

// ── Universal EXEC / global-config commands (every lab uses these) ──
export const ENABLE_PAT = new RegExp('^' + abbr('enable', 2) + '$', 'i');
export const CONFT_PAT = new RegExp('^' + abbr('configure', 4) + '\\s+' + abbr('terminal', 1) + '$', 'i');
export const NOSHUT_PAT = new RegExp('^no\\s+' + abbr('shutdown', 2) + '$', 'i');
export const EXIT_PAT = new RegExp('^' + abbr('exit', 2) + '$', 'i');
export const END_OR_EXIT_PAT = new RegExp('^(end|' + abbr('exit', 2) + ')$', 'i');

export function ifpat(n: number | string): RegExp {
  return new RegExp('^' + abbr('interface', 2) + '\\s+' + abbr('gigabitethernet', 1) + '\\s*0\\/' + n + '$', 'i');
}
export function ipAddrPat(ip: string, mask: string): RegExp {
  return new RegExp('^ip\\s+' + abbr('address', 2) + '\\s+' + escDots(ip) + '\\s+' + escDots(mask) + '$', 'i');
}
export function hostnamePat(name: string): RegExp {
  return new RegExp('^' + abbr('hostname', 2) + '\\s+' + name + '$', 'i');
}
export function ipRoutePat(net: string, mask: string, nexthop: string): RegExp {
  return new RegExp('^ip\\s+' + abbr('route', 5) + '\\s+' + escDots(net) + '\\s+' + escDots(mask) + '\\s+' + escDots(nexthop) + '$', 'i');
}

// write memory / copy running-config startup-config, in every real-world shorthand
export function writeMemPat(): RegExp {
  const writeMem = abbr('write', 2) + '\\s+' + abbr('memory', 1);
  const copyRunStart = abbr('copy', 3) + '\\s+' + abbr('running-config', 1) + '\\s+' + abbr('startup-config', 1);
  return new RegExp('^(' + writeMem + '|wr|' + copyRunStart + ')$', 'i');
}
export function showRunPat(): RegExp {
  return new RegExp('^(do\\s+)?' + abbr('show', 2) + '\\s+' + abbr('running-config', 3) + '$', 'i');
}
export function tracerouteBasicPat(ip: string): RegExp {
  return new RegExp('^' + abbr('traceroute', 2) + '\\s+' + escDots(ip) + '(\\s+.*)?$', 'i');
}

// ── RIP (lab6/7) ──
export const ROUTERRIP_PAT = new RegExp('^' + abbr('router', 6) + '\\s+rip$', 'i');
export const VERSION1_PAT = new RegExp('^' + abbr('version', 2) + '\\s+1$', 'i');
export const VERSION2_PAT = new RegExp('^' + abbr('version', 2) + '\\s+2$', 'i');
export function networkPat(net: string): RegExp {
  return new RegExp('^' + abbr('network', 3) + '\\s+' + escDots(net) + '$', 'i');
}

// ── EIGRP (lab8/10) ──
export function routerEigrpPat(asn: number | string): RegExp {
  return new RegExp('^' + abbr('router', 6) + '\\s+eigrp\\s+' + asn + '$', 'i');
}
export const NOAUTOSUM_PAT = new RegExp('^no\\s+' + abbr('auto-summary', 2) + '$', 'i');
export function networkWildcardPat(net: string, wildcard: string): RegExp {
  return new RegExp('^' + abbr('network', 3) + '\\s+' + escDots(net) + '\\s+' + escDots(wildcard) + '$', 'i');
}

// ── OSPF (lab9/10) ──
export function routerOspfPat(pid: number | string): RegExp {
  return new RegExp('^' + abbr('router', 6) + '\\s+ospf\\s+' + pid + '$', 'i');
}
export function networkAreaPat(net: string, wildcard: string, area: number | string): RegExp {
  return new RegExp('^' + abbr('network', 3) + '\\s+' + escDots(net) + '\\s+' + escDots(wildcard) + '\\s+' + abbr('area', 2) + '\\s+' + area + '$', 'i');
}

// ── Redistribution (lab10) ──
export function redistributeIntoOspfPat(otherProto: string, otherId: number | string): RegExp {
  return new RegExp('^' + abbr('redistribute', 3) + '\\s+' + otherProto + '\\s+' + otherId + '\\s+' + abbr('subnets', 3) + '$', 'i');
}
export function redistributeIntoEigrpPat(
  otherProto: string,
  otherId: number | string,
  bw: number | string,
  delay: number | string,
  reliability: number | string,
  load: number | string,
  mtu: number | string,
): RegExp {
  return new RegExp(
    '^' + abbr('redistribute', 3) + '\\s+' + otherProto + '\\s+' + otherId +
    '\\s+' + abbr('metric', 3) + '\\s+' + bw + '\\s+' + delay + '\\s+' + reliability + '\\s+' + load + '\\s+' + mtu + '$',
    'i',
  );
}

// ── BGP (lab11) ──
export function routerBgpPat(asn: number | string): RegExp {
  return new RegExp('^' + abbr('router', 6) + '\\s+bgp\\s+' + asn + '$', 'i');
}
export function neighborRemoteAsPat(ip: string, asn: number | string): RegExp {
  return new RegExp('^' + abbr('neighbor', 3) + '\\s+' + escDots(ip) + '\\s+remote-as\\s+' + asn + '$', 'i');
}
export function networkMaskPat(net: string, mask: string): RegExp {
  return new RegExp('^' + abbr('network', 3) + '\\s+' + escDots(net) + '\\s+' + abbr('mask', 2) + '\\s+' + escDots(mask) + '$', 'i');
}

// ── Device-hardening commands (lab4) ──
export function enableSecretPat(secret: string): RegExp {
  return new RegExp('^' + abbr('enable', 2) + '\\s+' + abbr('secret', 1) + '\\s+' + secret + '$', 'i');
}
export function usernameSecretPat(user: string, secret: string): RegExp {
  return new RegExp('^' + abbr('username', 2) + '\\s+' + user + '\\s+' + abbr('secret', 1) + '\\s+' + secret + '$', 'i');
}
export const CRYPTO_KEY_PAT = new RegExp(
  '^' + abbr('crypto', 3) + '\\s+' + abbr('key', 1) + '\\s+' + abbr('generate', 1) + '\\s+rsa\\s+' +
  abbr('general-keys', 3) + '\\s+' + abbr('modulus', 3) + '\\s+1024$',
  'i',
);
export function lineVtyPat(a: number | string, b: number | string): RegExp {
  return new RegExp('^' + abbr('line', 2) + '\\s+vty\\s+' + a + '\\s+' + b + '$', 'i');
}
export const LOGIN_LOCAL_PAT = new RegExp('^' + abbr('login', 3) + '\\s+' + abbr('local', 3) + '$', 'i');
export const TRANSPORT_INPUT_SSH_PAT = new RegExp('^' + abbr('transport', 2) + '\\s+' + abbr('input', 1) + '\\s+ssh$', 'i');
export function ipDomainNamePat(domain: string): RegExp {
  return new RegExp('^ip\\s+' + abbr('domain-name', 8) + '\\s+' + escDots(domain) + '$', 'i');
}

/* ════════════════════════════════════════════════════════════════════════════
   Layer 2 / switching — Laboratory II Lab 1-6 (Switch Concept, Basic Switch
   Configuration, VLAN & Inter-VLAN Routing, STP, EtherChannel, Switch Security).

   `minLen` follows the same rule as the router patterns above: the shortest
   prefix IOS itself accepts *in the position that word is typed*. Erring short
   is the safer error — isGibberish() recognises a real keyword, so a valid
   abbreviation we reject is scored as a wrong attempt against a student who
   typed correct Cisco. Three below are deliberately long because IOS genuinely
   rejects the short form:
     channel-group  9  — `channel-p` is channel-protocol, so `cha` is ambiguous
     routing        5  — `ip rout` is ambiguous with `ip route` (see ipRoutePat)
     active / auto  3  — both follow `channel-group N mode`, so `a` is ambiguous
   ════════════════════════════════════════════════════════════════════════════ */

// ── Interface selection ──
/** interface fastethernet 0/N — the switch access ports (fa0/1 … fa0/24). */
export function fastIfPat(n: number | string): RegExp {
  return new RegExp('^' + abbr('interface', 2) + '\\s+' + abbr('fastethernet', 1) + '\\s*0\\/' + n + '$', 'i');
}
/** interface vlan N — the management SVI on a switch, or the inter-VLAN
 *  gateway on a layer-3 switch. */
export function vlanIfPat(n: number | string): RegExp {
  return new RegExp('^' + abbr('interface', 2) + '\\s+' + abbr('vlan', 2) + '\\s*' + n + '$', 'i');
}
/** interface port-channel N — the logical EtherChannel interface. */
export function portChannelIfPat(n: number | string): RegExp {
  return new RegExp('^' + abbr('interface', 2) + '\\s+' + abbr('port-channel', 2) + '\\s*' + n + '$', 'i');
}
/** interface gigabitethernet 0/N.SUB — router-on-a-stick subinterface. The
 *  subinterface number is conventionally the VLAN id but IOS does not require
 *  it, so the two are separate arguments.
 *
 *  `n`, here and in ifpat(), is everything after the leading `0/`, not just a
 *  port number. Laboratory I's routers have two-part names, so it passes '0'
 *  and '1' for g0/0 and g0/1. The SRWE decks name ISR 4000 ports in three
 *  parts, so a Laboratory II lab passes '0/1' to mean g0/0/1 — ifpat('0/1')
 *  and subIfPat('0/1', 10) are how the three-part form is written. */
export function subIfPat(n: number | string, sub: number | string): RegExp {
  return new RegExp('^' + abbr('interface', 2) + '\\s+' + abbr('gigabitethernet', 1) + '\\s*0\\/' + n + '\\.' + sub + '$', 'i');
}
/** interface range fa0/1 - 2 — accepts `fa0/1 - 2`, `fa0/1-2` and the long form
 *  `fa0/1 - fa0/2`, all of which IOS takes. */
export function ifRangePat(type: 'fa' | 'gi', first: number | string, last: number | string): RegExp {
  const word = type === 'fa' ? 'fastethernet' : 'gigabitethernet';
  const t = abbr(word, 1);
  return new RegExp(
    '^' + abbr('interface', 2) + '\\s+' + abbr('range', 3) + '\\s+' + t + '\\s*0\\/' + first +
    '\\s*-\\s*(' + t + '\\s*0\\/)?' + last + '$',
    'i',
  );
}

// ── Switch management (Lab 2) ──
export function ipDefaultGatewayPat(ip: string): RegExp {
  return new RegExp('^ip\\s+' + abbr('default-gateway', 3) + '\\s+' + escDots(ip) + '$', 'i');
}
/** description <text> — free text, so the lab supplies the exact wording it
 *  expects and we match it literally (case-insensitively). */
export function descriptionPat(text: string): RegExp {
  return new RegExp('^' + abbr('description', 3) + '\\s+' + text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$', 'i');
}
/** ip routing — switches on layer-3 forwarding for SVI inter-VLAN routing.
 *  minLen 5 because `ip rout` cannot be told from `ip route`. */
export const IP_ROUTING_PAT = new RegExp('^ip\\s+' + abbr('routing', 5) + '$', 'i');

// ── Device hardening on a switch (Lab 2, from the NetAcad "Basic Switch
//    Configuration" worksheet) ──
export const NO_IP_DOMAIN_LOOKUP_PAT = new RegExp('^no\\s+ip\\s+' + abbr('domain-lookup', 8) + '$', 'i');
export const SERVICE_PASSWORD_ENCRYPTION_PAT = new RegExp(
  '^' + abbr('service', 4) + '\\s+' + abbr('password-encryption', 4) + '$', 'i');
/** banner motd # text # — the delimiter is whatever character follows `motd`,
 *  so the lab supplies the text and we accept any single non-space delimiter. */
export function bannerMotdPat(text: string): RegExp {
  const t = text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // The delimiter is captured by NAME, not by number: abbr() emits capture
  // groups of its own, so `\1` here pointed into the middle of `banner` and the
  // backreference never matched the closing delimiter.
  return new RegExp(
    '^' + abbr('banner', 3) + '\\s+' + abbr('motd', 1) + '\\s*(?<d>\\S)\\s*' + t + '\\s*\\k<d>$', 'i');
}
/** line console 0 — IOS accepts `con`, `cons` and the full `console`. */
export function lineConsolePat(n: number | string): RegExp {
  return new RegExp('^' + abbr('line', 2) + '\\s+' + abbr('console', 3) + '\\s+' + n + '$', 'i');
}
/** password <word>, typed in config-line. Distinct from `enable secret`: this
 *  one is stored reversibly unless `service password-encryption` is on, which
 *  is exactly why the worksheet turns that service on first. */
export function linePasswordPat(pw: string): RegExp {
  return new RegExp('^' + abbr('password', 4) + '\\s+' + pw + '$', 'i');
}
export const LOGIN_PAT = new RegExp('^' + abbr('login', 3) + '$', 'i');
export const LOGGING_SYNCHRONOUS_PAT = new RegExp(
  '^' + abbr('logging', 4) + '\\s+' + abbr('synchronous', 4) + '$', 'i');

// ── VLAN and trunking (Lab 3) ──
/** vlan N, typed in global config — enters config-vlan. */
export function vlanPat(id: number | string): RegExp {
  return new RegExp('^' + abbr('vlan', 2) + '\\s+' + id + '$', 'i');
}
/** name SALES, typed in config-vlan. */
export function vlanNamePat(name: string): RegExp {
  return new RegExp('^' + abbr('name', 2) + '\\s+' + name + '$', 'i');
}
export const SWITCHPORT_MODE_ACCESS_PAT = new RegExp(
  '^' + abbr('switchport', 2) + '\\s+' + abbr('mode', 2) + '\\s+' + abbr('access', 1) + '$', 'i');
export const SWITCHPORT_MODE_TRUNK_PAT = new RegExp(
  '^' + abbr('switchport', 2) + '\\s+' + abbr('mode', 2) + '\\s+' + abbr('trunk', 2) + '$', 'i');
export function switchportAccessVlanPat(id: number | string): RegExp {
  return new RegExp('^' + abbr('switchport', 2) + '\\s+' + abbr('access', 1) + '\\s+' + abbr('vlan', 2) + '\\s+' + id + '$', 'i');
}
export const SWITCHPORT_TRUNK_ENCAP_DOT1Q_PAT = new RegExp(
  '^' + abbr('switchport', 2) + '\\s+' + abbr('trunk', 2) + '\\s+' + abbr('encapsulation', 3) + '\\s+' + abbr('dot1q', 1) + '$', 'i');
export function switchportTrunkAllowedVlanPat(list: string): RegExp {
  return new RegExp(
    '^' + abbr('switchport', 2) + '\\s+' + abbr('trunk', 2) + '\\s+' + abbr('allowed', 3) +
    '\\s+' + abbr('vlan', 2) + '\\s+' + escVlanList(list) + '$', 'i');
}
export function switchportTrunkNativeVlanPat(id: number | string): RegExp {
  return new RegExp(
    '^' + abbr('switchport', 2) + '\\s+' + abbr('trunk', 2) + '\\s+' + abbr('native', 3) +
    '\\s+' + abbr('vlan', 2) + '\\s+' + id + '$', 'i');
}
/** encapsulation dot1Q N — on a router subinterface, not a switch port. */
export function encapsulationDot1qPat(vlan: number | string): RegExp {
  return new RegExp('^' + abbr('encapsulation', 3) + '\\s+' + abbr('dot1q', 1) + '\\s+' + vlan + '$', 'i');
}

// ── Spanning Tree (Lab 4) ──
export function stpModePat(mode: 'rapid-pvst' | 'pvst' | 'mst'): RegExp {
  const m = mode === 'rapid-pvst' ? abbr('rapid-pvst', 5) : mode;
  return new RegExp('^' + abbr('spanning-tree', 2) + '\\s+' + abbr('mode', 2) + '\\s+' + m + '$', 'i');
}
export function stpVlanRootPat(vlan: number | string, role: 'primary' | 'secondary'): RegExp {
  return new RegExp(
    '^' + abbr('spanning-tree', 2) + '\\s+' + abbr('vlan', 2) + '\\s+' + vlan +
    '\\s+' + abbr('root', 2) + '\\s+' + abbr(role, 1) + '$', 'i');
}
export function stpVlanPriorityPat(vlan: number | string, priority: number | string): RegExp {
  return new RegExp(
    '^' + abbr('spanning-tree', 2) + '\\s+' + abbr('vlan', 2) + '\\s+' + vlan +
    '\\s+' + abbr('priority', 3) + '\\s+' + priority + '$', 'i');
}
export const STP_PORTFAST_PAT = new RegExp('^' + abbr('spanning-tree', 2) + '\\s+' + abbr('portfast', 2) + '$', 'i');
export const STP_BPDUGUARD_ENABLE_PAT = new RegExp(
  '^' + abbr('spanning-tree', 2) + '\\s+' + abbr('bpduguard', 4) + '\\s+' + abbr('enable', 2) + '$', 'i');

// ── EtherChannel (Lab 5) ──
/** channel-group N mode active|passive|desirable|auto|on.
 *  minLen 9 on the keyword: IOS cannot tell `channel-g` from `channel-p`
 *  (channel-protocol) any sooner, and `active`/`auto` need 3 for the same
 *  reason on the other side. */
export function channelGroupPat(
  group: number | string,
  mode: 'active' | 'passive' | 'desirable' | 'auto' | 'on',
): RegExp {
  const m = mode === 'on' ? 'on' : abbr(mode, mode === 'active' || mode === 'auto' ? 3 : 1);
  return new RegExp(
    '^' + abbr('channel-group', 9) + '\\s+' + group + '\\s+' + abbr('mode', 2) + '\\s+' + m + '$', 'i');
}

// ── Switch security (Lab 6) ──
export const PORT_SECURITY_PAT = new RegExp(
  '^' + abbr('switchport', 2) + '\\s+' + abbr('port-security', 1) + '$', 'i');
export function portSecurityMaximumPat(n: number | string): RegExp {
  return new RegExp(
    '^' + abbr('switchport', 2) + '\\s+' + abbr('port-security', 1) + '\\s+' + abbr('maximum', 3) + '\\s+' + n + '$', 'i');
}
export const PORT_SECURITY_STICKY_PAT = new RegExp(
  '^' + abbr('switchport', 2) + '\\s+' + abbr('port-security', 1) + '\\s+' + abbr('mac-address', 3) + '\\s+' + abbr('sticky', 2) + '$', 'i');
export function portSecurityViolationPat(action: 'shutdown' | 'restrict' | 'protect'): RegExp {
  // `protect` and `restrict` share no prefix, but `shutdown` is the default and
  // students type it in full; 2 is unambiguous for all three.
  return new RegExp(
    '^' + abbr('switchport', 2) + '\\s+' + abbr('port-security', 1) + '\\s+' + abbr('violation', 3) +
    '\\s+' + abbr(action, 2) + '$', 'i');
}
export const IP_DHCP_SNOOPING_PAT = new RegExp('^ip\\s+' + abbr('dhcp', 2) + '\\s+' + abbr('snooping', 2) + '$', 'i');
export function ipDhcpSnoopingVlanPat(list: string): RegExp {
  return new RegExp('^ip\\s+' + abbr('dhcp', 2) + '\\s+' + abbr('snooping', 2) + '\\s+' + abbr('vlan', 2) + '\\s+' + escVlanList(list) + '$', 'i');
}
export const IP_DHCP_SNOOPING_TRUST_PAT = new RegExp('^ip\\s+' + abbr('dhcp', 2) + '\\s+' + abbr('snooping', 2) + '\\s+' + abbr('trust', 2) + '$', 'i');
export function ipArpInspectionVlanPat(list: string): RegExp {
  return new RegExp('^ip\\s+' + abbr('arp', 2) + '\\s+' + abbr('inspection', 3) + '\\s+' + abbr('vlan', 2) + '\\s+' + escVlanList(list) + '$', 'i');
}
export const IP_ARP_INSPECTION_TRUST_PAT = new RegExp('^ip\\s+' + abbr('arp', 2) + '\\s+' + abbr('inspection', 3) + '\\s+' + abbr('trust', 2) + '$', 'i');

// ── Layer 2 verification commands ──
// All accept the `do ` prefix, since these get typed from config mode too.
const DO = '(do\\s+)?';
export const SHOW_VLAN_BRIEF_PAT = new RegExp('^' + DO + abbr('show', 2) + '\\s+' + abbr('vlan', 2) + '(\\s+' + abbr('brief', 1) + ')?$', 'i');
export const SHOW_SPANNING_TREE_PAT = new RegExp('^' + DO + abbr('show', 2) + '\\s+' + abbr('spanning-tree', 2) + '(\\s+.*)?$', 'i');
export const SHOW_ETHERCHANNEL_SUMMARY_PAT = new RegExp('^' + DO + abbr('show', 2) + '\\s+' + abbr('etherchannel', 2) + '(\\s+' + abbr('summary', 4) + ')?$', 'i');
export const SHOW_INTERFACES_TRUNK_PAT = new RegExp('^' + DO + abbr('show', 2) + '\\s+' + abbr('interfaces', 2) + '\\s+' + abbr('trunk', 2) + '$', 'i');
export const SHOW_PORT_SECURITY_PAT = new RegExp('^' + DO + abbr('show', 2) + '\\s+' + abbr('port-security', 1) + '(\\s+.*)?$', 'i');
export const SHOW_MAC_TABLE_PAT = new RegExp('^' + DO + abbr('show', 2) + '\\s+' + abbr('mac', 3) + '(\\s+' + abbr('address-table', 1) + ')?$', 'i');
/** show ip interface brief — the router-on-a-stick check: a subinterface that
 *  never came up, or came up on the wrong address, shows here. `interfaces` is
 *  spelled with the trailing s so abbr() accepts both IOS spellings; minLen 2
 *  because `show ip i` is ambiguous with `show ip igmp`. `brief` is required:
 *  the unabbreviated `show ip interface` prints a screenful per interface and
 *  is a different command to a student reading the output. */
export const SHOW_IP_INT_BRIEF_PAT = new RegExp(
  '^' + DO + abbr('show', 2) + '\\s+ip\\s+' + abbr('interfaces', 2) + '\\s+' + abbr('brief', 1) + '$', 'i');

// ── Terminal keyword lists — shared by isGibberish() and tabComplete() in every
// lab's terminal component. config-router is deliberately NOT included: RIP/EIGRP/
// OSPF/BGP each accept different sub-commands, so each lab passes its own list to
// modeKeywords(configRouterWords). ──
export const BASE_MODE_KEYWORDS: Record<string, string[]> = {
  exec: ['enable', 'ping'],
  'exec-priv': ['configure', 'terminal', 'write', 'memory', 'copy', 'running-config', 'startup-config',
    'ping', 'traceroute', 'show', 'ip', 'route', 'bgp', 'summary'],
  config: ['interface', 'ip', 'route', 'end', 'exit', 'do', 'router', 'hostname', 'show',
    'protocols', 'rip', 'eigrp', 'ospf', 'bgp', 'neighbor', 'neighbors', 'summary',
    'enable', 'secret', 'username', 'crypto', 'key', 'generate', 'rsa', 'general-keys',
    'modulus', 'line', 'vty', 'domain-name', 'brief'],
  'config-if': ['ip', 'address', 'no', 'shutdown', 'exit'],
  'config-line': ['login', 'local', 'transport', 'input', 'ssh', 'exit'],
};

/** The switching vocabulary, kept apart from BASE_MODE_KEYWORDS and merged in
 *  only by the labs that need it. Folding it into the base lists would change
 *  Lab 4-11 behaviour: `switchport mode access` typed into a router lab is
 *  currently gibberish and costs nothing, and it should stay that way rather
 *  than silently start counting as a wrong attempt in a lab that has no switch.
 *
 *  Every new mode here needs an entry even if the list is short, because
 *  isGibberish() treats an unknown mode as "no keywords" and then nothing typed
 *  in it is ever counted wrong. */
export const SWITCH_MODE_KEYWORDS: Record<string, string[]> = {
  'exec-priv': ['show', 'vlan', 'brief', 'spanning-tree', 'etherchannel', 'summary',
    'interfaces', 'trunk', 'port-security', 'mac', 'address-table'],
  config: ['vlan', 'spanning-tree', 'mode', 'rapid-pvst', 'pvst', 'root', 'primary', 'secondary',
    'priority', 'ip', 'routing', 'default-gateway', 'domain-lookup', 'dhcp', 'snooping', 'arp', 'inspection',
    // gigabitethernet belongs here as well as in the base list: a router-on-a-stick
    // lab is a switching lab that also configures a router, and without the word
    // `interface g0/0/1.10` is read as gibberish and never counted wrong.
    'interface', 'range', 'fastethernet', 'gigabitethernet', 'port-channel', 'service',
    'password-encryption', 'banner', 'motd',
    'line', 'console', 'no', 'exit', 'end', 'do', 'show'],
  'config-if': ['switchport', 'mode', 'access', 'trunk', 'vlan', 'encapsulation', 'dot1q',
    'allowed', 'native', 'port-security', 'maximum', 'mac-address', 'sticky', 'violation',
    'shutdown', 'restrict', 'protect', 'spanning-tree', 'portfast', 'bpduguard', 'enable',
    'channel-group', 'channel-protocol', 'description', 'ip', 'address', 'dhcp', 'snooping',
    'arp', 'inspection', 'trust', 'no', 'exit'],
  // `vlan 10` from global config lands here; `name` is effectively the only
  // command a lab uses, but `no`/`exit`/`shutdown` are real and students try them.
  'config-vlan': ['name', 'no', 'shutdown', 'exit', 'end'],
  // `line con 0` lands in config-line, which the base list already covers for
  // SSH; the worksheet's console/telnet path needs these as well.
  'config-line': ['password', 'login', 'logging', 'synchronous', 'exit', 'end'],
  // Router-on-a-stick subinterface: encapsulation first, then an address.
  'config-subif': ['encapsulation', 'dot1q', 'ip', 'address', 'no', 'shutdown', 'exit', 'end'],
};

/** `extraModeWords` merges additional vocabulary per mode on top of the base
 *  lists — pass SWITCH_MODE_KEYWORDS from a Laboratory II lab. Merging is
 *  additive and de-duplicated so a mode that exists in both keeps both sets. */
export function modeKeywords(
  configRouterWords?: string[],
  extraModeWords?: Record<string, string[]>,
): Record<string, string[]> {
  const m: Record<string, string[]> = {};
  Object.keys(BASE_MODE_KEYWORDS).forEach((k) => {
    m[k] = BASE_MODE_KEYWORDS[k].slice();
  });
  if (configRouterWords) m['config-router'] = configRouterWords;
  if (extraModeWords) {
    Object.keys(extraModeWords).forEach((k) => {
      const merged = (m[k] || []).concat(extraModeWords[k]);
      m[k] = merged.filter((w, i) => merged.indexOf(w) === i);
    });
  }
  return m;
}
