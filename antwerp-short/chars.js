'use strict';
// Cast for the Antwerp diamond heist short — nobody is bald: fedora, beanies, caps, berets or full hair.
Object.assign(CH, {
  // Leonardo Notarbartolo: grey suit, fedora, mustache
  leo:    {kind:'crew', skin:'#FFFFFF', hair:'#5B4636', cheek:'#F2A08F', shirt:'#6E7580', pants:'#4E545C', suit:true, tie:'#9E1B1B', pocket:'#E8B931', hat:'fedora', hatC:'#3B3F46', hatD:'#141414', sw:64, hw:60, legW:22, mustache:true, shoes:'#2A1A12'},
  // same man in prison: orange jumpsuit, full hair
  leoJail:{kind:'crew', skin:'#FFFFFF', hair:'#5B4636', cheek:'#F2A08F', shirt:'#F07A1A', pants:'#F07A1A', jumpsuit:true, num:'2003', hat:'hair', sw:64, hw:60, legW:22, mustache:true},
  // the crew ("School of Turin"), beanies
  speedy: {kind:'crew', skin:'#FFFFFF', hair:'#2B1B12', cheek:'#F2A08F', shirt:'#2B2F36', pants:'#1E2228', sweater:true, hat:'beanie', hatC:'#D62828', sw:60, hw:58, legW:22, bangs:true},
  genius: {kind:'crew', skin:'#F6E3CF', hair:'#7A4A22', cheek:'#F2A08F', shirt:'#3A3F4A', pants:'#22262E', sweater:true, hat:'beanie', hatC:'#2E8B57', sw:60, hw:58, legW:22, glasses:true},
  monster:{kind:'crew', skin:'#E8C3A0', hair:'#1A1210', cheek:'#D98870', shirt:'#262626', pants:'#191919', sweater:true, hat:'beanie', hatC:'#3A3A3A', pom:'#5A5A5A', sw:74, hw:72, legW:26, beard:true},
  keys:   {kind:'crew', skin:'#FFFFFF', hair:'#B5651D', cheek:'#F2A08F', shirt:'#2F3A55', pants:'#1F2638', sweater:true, hat:'beanie', hatC:'#F4B400', sw:58, hw:56, legW:22, mustache:true},
  // diamond centre guards
  guard1: {kind:'crew', skin:'#FFFFFF', hair:'#3A2618', cheek:'#F2A08F', shirt:'#5D7FA3', pants:'#1F2B3D', uniform:true, tie:'#1F2B3D', hat:'guard', hatC:'#1F2B3D', hatD:'#111827', badge:'#C9CED6', sw:66, hw:62, legW:22, mustache:true},
  guard2: {kind:'crew', skin:'#D9A47A', hair:'#120C08', cheek:'#C97A60', shirt:'#5D7FA3', pants:'#1F2B3D', uniform:true, tie:'#1F2B3D', hat:'guard', hatC:'#1F2B3D', hatD:'#111827', badge:'#C9CED6', sw:62, hw:60, legW:22},
  // the forest owner (flat cap, field jacket)
  farmer: {kind:'crew', skin:'#FFFFFF', hair:'#B9B9B9', cheek:'#F2A08F', shirt:'#4F6B3A', pants:'#5C4A32', coat:true, collar:'#7A5A34', hat:'flat', hatC:'#8A7356', sw:64, hw:64, legW:22, mustache:true, shoes:'#3B2A1E'},
  // Belgian federal police
  cop:    {kind:'crew', skin:'#F6E3CF', hair:'#3A2618', cheek:'#F2A08F', shirt:'#24345E', pants:'#1A2340', uniform:true, collar:'#1A2340', patch:'#E8231B', badge:'#E8B931', hat:'police', hatC:'#1A2340', sw:64, hw:62, legW:22},
  // street people
  p1: {kind:'crew', skin:'#FFFFFF', hair:'#3A2618', cheek:'#F2A08F', shirt:'#C0392B', pants:'#2F4A7A', hat:'cap', hatC:'#2E6FB7', hatD:'#FFFFFF', sw:58, hw:56, legW:20},
  p2: {kind:'crew', skin:'#E2B48C', hair:'#1A1210', cheek:'#D98870', shirt:'#E9DFC6', pants:'#3B3B3B', hat:'beret', hatC:'#2B2B2B', sw:56, hw:58, legW:20},
  p3: {kind:'crew', skin:'#FFFFFF', hair:'#C8A060', cheek:'#F2A08F', shirt:'#2A9D8F', pants:'#264653', hat:'hair', hairL:'#E2C48A', sw:54, hw:56, legW:20},
  p4: {kind:'crew', skin:'#F6E3CF', hair:'#5A3A22', cheek:'#F2A08F', shirt:'#34495E', pants:'#2C3E50', suit:true, tie:'#2E86C1', hat:'fedora', hatC:'#6B4F2A', hatD:'#2A1A12', sw:60, hw:58, legW:20},
  p5: {kind:'crew', skin:'#D9A47A', hair:'#120C08', cheek:'#C97A60', shirt:'#8E44AD', pants:'#2B2B2B', hat:'hair', sw:56, hw:56, legW:20},
  p6: {kind:'crew', skin:'#FFFFFF', hair:'#7A4A22', cheek:'#F2A08F', shirt:'#F4C430', pants:'#3D5A80', hat:'beanie', hatC:'#3D5A80', pom:'#FFFFFF', sw:54, hw:54, legW:20},
  p7: {kind:'crew', skin:'#FFFFFF', hair:'#9A9A9A', cheek:'#F2A08F', shirt:'#5B4636', pants:'#3B3B3B', coat:true, collar:'#3B2A1E', hat:'flat', hatC:'#5A5A5A', sw:60, hw:60, legW:20, mustache:true},
});
const WALKERS = ['p1','p2','p3','p4','p5','p6','p7'];
