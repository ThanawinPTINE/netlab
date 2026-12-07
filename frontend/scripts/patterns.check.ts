/* NETLab — regression + acceptance checks for ciscoPatterns.ts.
 *
 * CLAUDE.md requires that after any change here, every STEPS[].answer across
 * every lab still matches its own command chain, in the abbreviated forms too.
 * This file does that mechanically instead of by eye, and adds accept/reject
 * cases for the Layer 2 commands.
 *
 * Run it with check-patterns.mjs (compiles with tsc, then node).
 */
import * as P from '../src/lib/ciscoPatterns';
import type { Step } from '../src/types/configLab';

import { STEPS as L4 } from '../src/labs/lab04/lab4Data';
import { STEPS as L5 } from '../src/labs/lab05/lab5Data';
import { STEPS as L6 } from '../src/labs/lab06/lab6Data';
import { STEPS as L7 } from '../src/labs/lab07/lab7Data';
import { STEPS as L8 } from '../src/labs/lab08/lab8Data';
import { STEPS as L9 } from '../src/labs/lab09/lab9Data';
import { STEPS as L10 } from '../src/labs/lab10/lab10Data';
import { STEPS as L11 } from '../src/labs/lab11/lab11Data';
// Laboratory II — the switching labs exercise the Layer 2 block, so they
// belong in the same regression as Lab 4-11.
import { STEPS as N2L2 } from '../src/labs2/lab02/lab2Data';

let pass = 0;
const failures: string[] = [];

function ok(cond: boolean, what: string) {
  if (cond) pass++;
  else failures.push(what);
}

function accepts(re: RegExp, s: string, label: string) {
  ok(re.test(s), `${label}: should ACCEPT ${JSON.stringify(s)}`);
}
function rejects(re: RegExp, s: string, label: string) {
  ok(!re.test(s), `${label}: should REJECT ${JSON.stringify(s)}`);
}

/* ── 1. Regression: every lab's answer still matches its own command chain ──
 * An answer is the step's commands, one per line, in order; commands[i].pat is
 * the regex for line i. A mismatch means the library change broke that lab. */
function checkLab(name: string, steps: Step[]) {
  steps.forEach((s) => {
    // `in` rather than `!s.type`: the discriminant is optional on the terminal
    // step, which is not enough for the compiler to narrow the union here.
    if (!('commands' in s)) return; // pcconfig / pcping steps have no commands
    const lines = s.answer.split('\n').map((l) => l.trim()).filter(Boolean);
    ok(
      lines.length === s.commands.length,
      `${name} step ${s.id} "${s.name}": answer has ${lines.length} lines but ${s.commands.length} commands`,
    );
    lines.forEach((line, i) => {
      const p = s.commands[i];
      if (!p) return;
      ok(p.pat.test(line), `${name} step ${s.id} line ${i + 1}: ${JSON.stringify(line)} no longer matches its pattern`);
    });
  });
}

/* ── 2. The abbreviated forms CLAUDE.md asks to be verified too ──
 * Each entry is a real answer line and the shorthand a student would type. */
const ABBREVIATIONS: [RegExp, string[]][] = [
  [P.ENABLE_PAT, ['en', 'ena', 'enable']],
  [P.CONFT_PAT, ['conf t', 'config term', 'configure terminal']],
  [P.NOSHUT_PAT, ['no sh', 'no shut', 'no shutdown']],
  [P.EXIT_PAT, ['ex', 'exit']],
  [P.ifpat(1), ['int g0/1', 'interface gi 0/1', 'inter gig0/1', 'interface gigabitethernet 0/1']],
  [P.ipAddrPat('10.0.0.1', '255.255.255.252'), ['ip ad 10.0.0.1 255.255.255.252', 'ip address 10.0.0.1 255.255.255.252']],
  [P.hostnamePat('R1'), ['ho R1', 'hostname R1']],
  [P.ipRoutePat('192.168.3.0', '255.255.255.0', '10.0.0.2'), ['ip route 192.168.3.0 255.255.255.0 10.0.0.2']],
  [P.routerOspfPat(1), ['router ospf 1']],
  [P.neighborRemoteAsPat('172.30.2.2', 200), ['nei 172.30.2.2 remote-as 200', 'neighbor 172.30.2.2 remote-as 200']],
  [P.writeMemPat(), ['wr', 'write mem', 'write memory', 'copy run start', 'copy running-config startup-config']],
];

/* ── 3. Layer 2: what the new patterns must accept and must not ── */
function checkLayer2() {
  // interface selection
  accepts(P.fastIfPat(1), 'int fa0/1', 'fastIfPat');
  accepts(P.fastIfPat(1), 'interface fastethernet 0/1', 'fastIfPat');
  accepts(P.fastIfPat(1), 'int f0/1', 'fastIfPat');
  rejects(P.fastIfPat(1), 'int fa0/2', 'fastIfPat');
  rejects(P.fastIfPat(1), 'int g0/1', 'fastIfPat wrong media');

  accepts(P.vlanIfPat(99), 'int vlan 99', 'vlanIfPat');
  accepts(P.vlanIfPat(99), 'interface vlan99', 'vlanIfPat');
  rejects(P.vlanIfPat(99), 'int vlan 1', 'vlanIfPat');

  accepts(P.portChannelIfPat(1), 'int po1', 'portChannelIfPat');
  accepts(P.portChannelIfPat(1), 'interface port-channel 1', 'portChannelIfPat');

  accepts(P.subIfPat(0, 10), 'int g0/0.10', 'subIfPat');
  accepts(P.subIfPat(0, 10), 'interface gigabitethernet 0/0.10', 'subIfPat');
  rejects(P.subIfPat(0, 10), 'int g0/0', 'subIfPat needs the subinterface');

  // Three-part ISR 4000 port names, which the SRWE decks use (R1 G0/0/1) and
  // Laboratory II Lab 3 therefore needs. Both helpers take everything after the
  // leading '0/', so '0/1' means g0/0/1 — undocumented until now, and the only
  // thing standing between a correct answer and a wrong-attempt count.
  accepts(P.ifpat('0/1'), 'int g0/0/1', 'ifpat three-part port');
  accepts(P.ifpat('0/1'), 'interface gigabitethernet 0/0/1', 'ifpat three-part port');
  rejects(P.ifpat('0/1'), 'int g0/1', 'ifpat three-part must not match the two-part port');
  // g0/1 and g0/10 are different ports, and only the end anchor tells them
  // apart. Mutation-tested: dropping the '$' from ifpat leaves every other
  // check in this file green and turns this one red.
  rejects(P.ifpat(1), 'int g0/10', 'ifpat must not match a longer port number');
  rejects(P.subIfPat('0/1', 1), 'int g0/0/1.10', 'subIfPat must not match a longer subinterface');
  accepts(P.subIfPat('0/1', 10), 'int g0/0/1.10', 'subIfPat three-part port');
  accepts(P.subIfPat('0/1', 20), 'interface gig 0/0/1.20', 'subIfPat three-part port');
  rejects(P.subIfPat('0/1', 10), 'int g0/0/1.20', 'subIfPat pins the subinterface number');
  rejects(P.subIfPat('0/1', 10), 'int g0/0/1', 'subIfPat three-part needs the subinterface');

  accepts(P.SHOW_IP_INT_BRIEF_PAT, 'show ip interface brief', 'SHOW_IP_INT_BRIEF_PAT');
  accepts(P.SHOW_IP_INT_BRIEF_PAT, 'sh ip int br', 'SHOW_IP_INT_BRIEF_PAT');
  accepts(P.SHOW_IP_INT_BRIEF_PAT, 'show ip interfaces brief', 'SHOW_IP_INT_BRIEF_PAT plural');
  accepts(P.SHOW_IP_INT_BRIEF_PAT, 'do sh ip int br', 'SHOW_IP_INT_BRIEF_PAT from config mode');
  rejects(P.SHOW_IP_INT_BRIEF_PAT, 'sh ip i br', 'show ip i is ambiguous with show ip igmp');
  rejects(P.SHOW_IP_INT_BRIEF_PAT, 'sh ip int', 'brief is a different command from show ip interface');
  rejects(P.SHOW_IP_INT_BRIEF_PAT, 'sh ip route', 'SHOW_IP_INT_BRIEF_PAT');
  // `show interfaces brief` is a real but different command — it is the ip word
  // that makes this the router-on-a-stick check. Mutation-tested: making that
  // word optional turns this case red and nothing else.
  rejects(P.SHOW_IP_INT_BRIEF_PAT, 'sh int br', 'the ip word is not optional');

  accepts(P.ifRangePat('fa', 1, 2), 'int range fa0/1 - 2', 'ifRangePat');
  accepts(P.ifRangePat('fa', 1, 2), 'interface range fastethernet 0/1 - 2', 'ifRangePat');
  accepts(P.ifRangePat('fa', 1, 2), 'int ran fa0/1-2', 'ifRangePat');
  accepts(P.ifRangePat('fa', 1, 2), 'int range fa0/1 - fa0/2', 'ifRangePat long form');
  rejects(P.ifRangePat('fa', 1, 2), 'int range fa0/1 - 3', 'ifRangePat');

  // switch management
  accepts(P.ipDefaultGatewayPat('192.168.1.1'), 'ip def 192.168.1.1', 'ipDefaultGatewayPat');
  accepts(P.ipDefaultGatewayPat('192.168.1.1'), 'ip default-gateway 192.168.1.1', 'ipDefaultGatewayPat');
  accepts(P.descriptionPat('Link to R1'), 'des Link to R1', 'descriptionPat');
  accepts(P.descriptionPat('Link to R1'), 'description Link to R1', 'descriptionPat');
  accepts(P.IP_ROUTING_PAT, 'ip routing', 'IP_ROUTING_PAT');
  accepts(P.IP_ROUTING_PAT, 'ip routi', 'IP_ROUTING_PAT');
  // the whole reason routing is minLen 5 — `ip rout` is ambiguous with ip route
  rejects(P.IP_ROUTING_PAT, 'ip rout', 'IP_ROUTING_PAT must not take the ambiguous prefix');
  rejects(P.IP_ROUTING_PAT, 'ip route', 'IP_ROUTING_PAT vs ip route');

  // VLAN / trunking
  accepts(P.vlanPat(10), 'vlan 10', 'vlanPat');
  accepts(P.vlanPat(10), 'vl 10', 'vlanPat');
  accepts(P.vlanNamePat('SALES'), 'name SALES', 'vlanNamePat');
  accepts(P.vlanNamePat('SALES'), 'na SALES', 'vlanNamePat');
  accepts(P.SWITCHPORT_MODE_ACCESS_PAT, 'sw mo a', 'SWITCHPORT_MODE_ACCESS_PAT');
  accepts(P.SWITCHPORT_MODE_ACCESS_PAT, 'switchport mode access', 'SWITCHPORT_MODE_ACCESS_PAT');
  rejects(P.SWITCHPORT_MODE_ACCESS_PAT, 'switchport mode trunk', 'SWITCHPORT_MODE_ACCESS_PAT');
  accepts(P.SWITCHPORT_MODE_TRUNK_PAT, 'sw mo tr', 'SWITCHPORT_MODE_TRUNK_PAT');
  accepts(P.switchportAccessVlanPat(10), 'sw a vl 10', 'switchportAccessVlanPat');
  accepts(P.switchportAccessVlanPat(10), 'switchport access vlan 10', 'switchportAccessVlanPat');
  rejects(P.switchportAccessVlanPat(10), 'switchport access vlan 20', 'switchportAccessVlanPat');
  accepts(P.SWITCHPORT_TRUNK_ENCAP_DOT1Q_PAT, 'sw tr enc dot1q', 'trunk encapsulation');
  accepts(P.SWITCHPORT_TRUNK_ENCAP_DOT1Q_PAT, 'switchport trunk encapsulation dot1Q', 'trunk encapsulation');
  accepts(P.switchportTrunkAllowedVlanPat('10,20'), 'sw tr all vl 10,20', 'trunk allowed');
  accepts(P.switchportTrunkAllowedVlanPat('10,20'), 'switchport trunk allowed vlan 10, 20', 'trunk allowed spaced');
  accepts(P.switchportTrunkAllowedVlanPat('10-20'), 'switchport trunk allowed vlan 10 - 20', 'trunk allowed range');
  rejects(P.switchportTrunkAllowedVlanPat('10,20'), 'switchport trunk allowed vlan 10,30', 'trunk allowed');
  accepts(P.switchportTrunkNativeVlanPat(99), 'sw tr nat vl 99', 'trunk native');
  accepts(P.encapsulationDot1qPat(10), 'enc dot1q 10', 'encapsulationDot1qPat');
  accepts(P.encapsulationDot1qPat(10), 'encapsulation dot1Q 10', 'encapsulationDot1qPat');
  // `en` is ambiguous with `end` in this mode, so it must not be accepted
  rejects(P.encapsulationDot1qPat(10), 'en dot1q 10', 'encapsulationDot1qPat ambiguous prefix');

  // STP
  accepts(P.stpModePat('rapid-pvst'), 'sp mo rapid-pvst', 'stpModePat');
  accepts(P.stpModePat('rapid-pvst'), 'spanning-tree mode rapid-pvst', 'stpModePat');
  accepts(P.stpVlanRootPat(10, 'primary'), 'sp vl 10 ro p', 'stpVlanRootPat');
  accepts(P.stpVlanRootPat(10, 'primary'), 'spanning-tree vlan 10 root primary', 'stpVlanRootPat');
  rejects(P.stpVlanRootPat(10, 'primary'), 'spanning-tree vlan 10 root secondary', 'stpVlanRootPat');
  accepts(P.stpVlanPriorityPat(10, 4096), 'spanning-tree vlan 10 priority 4096', 'stpVlanPriorityPat');
  accepts(P.STP_PORTFAST_PAT, 'sp po', 'STP_PORTFAST_PAT');
  accepts(P.STP_PORTFAST_PAT, 'spanning-tree portfast', 'STP_PORTFAST_PAT');
  accepts(P.STP_BPDUGUARD_ENABLE_PAT, 'spanning-tree bpduguard enable', 'STP_BPDUGUARD_ENABLE_PAT');
  accepts(P.STP_BPDUGUARD_ENABLE_PAT, 'sp bpdu en', 'STP_BPDUGUARD_ENABLE_PAT');

  // EtherChannel
  accepts(P.channelGroupPat(1, 'active'), 'channel-group 1 mode active', 'channelGroupPat');
  accepts(P.channelGroupPat(1, 'active'), 'channel-g 1 mo act', 'channelGroupPat');
  // IOS cannot resolve `cha` (channel-group vs channel-protocol), nor `a`
  rejects(P.channelGroupPat(1, 'active'), 'cha 1 mode active', 'channelGroupPat ambiguous keyword');
  rejects(P.channelGroupPat(1, 'active'), 'channel-group 1 mode a', 'channelGroupPat ambiguous mode');
  accepts(P.channelGroupPat(1, 'passive'), 'channel-group 1 mode p', 'channelGroupPat passive');
  accepts(P.channelGroupPat(2, 'on'), 'channel-group 2 mode on', 'channelGroupPat on');
  rejects(P.channelGroupPat(1, 'active'), 'channel-group 1 mode passive', 'channelGroupPat');

  // port security / DHCP snooping / DAI
  accepts(P.PORT_SECURITY_PAT, 'switchport port-security', 'PORT_SECURITY_PAT');
  accepts(P.PORT_SECURITY_PAT, 'sw p', 'PORT_SECURITY_PAT');
  accepts(P.portSecurityMaximumPat(2), 'switchport port-security maximum 2', 'portSecurityMaximumPat');
  accepts(P.portSecurityMaximumPat(2), 'sw p max 2', 'portSecurityMaximumPat');
  rejects(P.portSecurityMaximumPat(2), 'switchport port-security maximum 3', 'portSecurityMaximumPat');
  accepts(P.PORT_SECURITY_STICKY_PAT, 'switchport port-security mac-address sticky', 'sticky');
  accepts(P.PORT_SECURITY_STICKY_PAT, 'sw p mac st', 'sticky');
  accepts(P.portSecurityViolationPat('shutdown'), 'switchport port-security violation shutdown', 'violation');
  accepts(P.portSecurityViolationPat('restrict'), 'sw p vio re', 'violation');
  rejects(P.portSecurityViolationPat('shutdown'), 'switchport port-security violation restrict', 'violation');
  accepts(P.IP_DHCP_SNOOPING_PAT, 'ip dhcp snooping', 'IP_DHCP_SNOOPING_PAT');
  accepts(P.IP_DHCP_SNOOPING_PAT, 'ip dh sn', 'IP_DHCP_SNOOPING_PAT');
  accepts(P.ipDhcpSnoopingVlanPat('10'), 'ip dhcp snooping vlan 10', 'snooping vlan');
  accepts(P.IP_DHCP_SNOOPING_TRUST_PAT, 'ip dhcp snooping trust', 'snooping trust');
  accepts(P.ipArpInspectionVlanPat('10'), 'ip arp inspection vlan 10', 'DAI vlan');
  accepts(P.IP_ARP_INSPECTION_TRUST_PAT, 'ip arp inspection trust', 'DAI trust');

  // verification commands
  accepts(P.SHOW_VLAN_BRIEF_PAT, 'show vlan brief', 'SHOW_VLAN_BRIEF_PAT');
  accepts(P.SHOW_VLAN_BRIEF_PAT, 'sh vl br', 'SHOW_VLAN_BRIEF_PAT');
  accepts(P.SHOW_VLAN_BRIEF_PAT, 'do show vlan', 'SHOW_VLAN_BRIEF_PAT with do');
  accepts(P.SHOW_SPANNING_TREE_PAT, 'show spanning-tree vlan 10', 'SHOW_SPANNING_TREE_PAT');
  accepts(P.SHOW_ETHERCHANNEL_SUMMARY_PAT, 'show etherchannel summary', 'SHOW_ETHERCHANNEL_SUMMARY_PAT');
  accepts(P.SHOW_INTERFACES_TRUNK_PAT, 'sh int trunk', 'SHOW_INTERFACES_TRUNK_PAT');
  accepts(P.SHOW_PORT_SECURITY_PAT, 'show port-security interface fa0/1', 'SHOW_PORT_SECURITY_PAT');
  accepts(P.SHOW_MAC_TABLE_PAT, 'show mac address-table', 'SHOW_MAC_TABLE_PAT');
}

/* ── 4. Mode keyword wiring ── */
function checkKeywords() {
  const base = P.modeKeywords(['network', 'version']);
  ok(base['config-router'].indexOf('network') >= 0, 'modeKeywords keeps configRouterWords');
  ok(base['config-if'].indexOf('switchport') < 0, 'router labs must NOT gain switch vocabulary');
  ok(base['config-vlan'] === undefined, 'router labs must not gain config-vlan');

  const sw = P.modeKeywords(undefined, P.SWITCH_MODE_KEYWORDS);
  ok(sw['config-if'].indexOf('switchport') >= 0, 'switch labs gain switchport');
  ok(sw['config-if'].indexOf('address') >= 0, 'switch labs keep the base config-if words');
  ok(sw['config-vlan'] !== undefined && sw['config-vlan'].indexOf('name') >= 0, 'config-vlan has a keyword list');
  ok(sw['config-subif'] !== undefined && sw['config-subif'].indexOf('encapsulation') >= 0, 'config-subif has a keyword list');
  const ifWords = sw['config-if'];
  ok(ifWords.length === ifWords.filter((w, i) => ifWords.indexOf(w) === i).length, 'merged lists are de-duplicated');

  // Every mode a Laboratory II lab can reach must have words, or isGibberish()
  // silently stops counting wrong attempts there.
  ['exec', 'exec-priv', 'config', 'config-if', 'config-vlan', 'config-subif'].forEach((m) => {
    ok(Array.isArray(sw[m]) && sw[m].length > 0, `mode ${m} has no keyword list`);
  });
}

// ── run ──
checkLab('lab4', L4 as Step[]);
checkLab('lab5', L5 as Step[]);
checkLab('lab6', L6 as Step[]);
checkLab('lab7', L7 as Step[]);
checkLab('lab8', L8 as Step[]);
checkLab('lab9', L9 as Step[]);
checkLab('lab10', L10 as Step[]);
checkLab('lab11', L11 as Step[]);
checkLab('netlab2-lab2', N2L2 as Step[]);

ABBREVIATIONS.forEach(([re, forms]) => {
  forms.forEach((f) => accepts(re, f, 'abbreviation'));
});

checkLayer2();
checkKeywords();

console.log(`checks passed: ${pass}`);
if (failures.length) {
  console.log(`\nFAILURES (${failures.length}):`);
  failures.forEach((f) => console.log('  - ' + f));
  process.exitCode = 1;
} else {
  console.log('ALL GREEN');
}
