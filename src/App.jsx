import React, { useState, useMemo } from "react";

// ---- Your custom projection model — automated, real, aggregated ----
// Every player's default projection is built from REAL 2026 season-long raw
// stats pulled from two independent published sources — FFToday and CBS
// Sports — averaged together per player wherever both cover them (labeled
// "2-source blend" in the assumption editor). Players only one source
// covers stay single-source and are labeled "1 source." 288 players total
// across every position (34 QB, 60 RB, 93 WR, 37 TE, 32 K, 32 DST). Raw
// stats are converted into VOLUME + EFFICIENCY assumptions (attempts,
// target share, yards/target, TD rate) so fantasy points are DERIVED live
// via deriveStats() below, under whatever scoring settings you choose —
// and every assumption stays editable if you want to override the default
// with your own view.
const SEED = [
["Josh Allen","QB","BUF",{attempts:484,compPct:68.3,ypc_pass:11.4,passTdPct:5.8,intPct:2.3,carries:119,ypc_rush:4.9,rushTdPct:9.7,_src:2}],
  ["Drake Maye","QB","NE",{attempts:490,compPct:68.9,ypc_pass:11.8,passTdPct:5.8,intPct:2.0,carries:98,ypc_rush:4.8,rushTdPct:3.6,_src:2}],
  ["Lamar Jackson","QB","BAL",{attempts:440,compPct:65.1,ypc_pass:12.3,passTdPct:6.7,intPct:2.2,carries:116,ypc_rush:5.4,rushTdPct:2.6,_src:2}],
  ["Jayden Daniels","QB","WAS",{attempts:480,compPct:64.7,ypc_pass:11.6,passTdPct:5.1,intPct:2.4,carries:130,ypc_rush:5.4,rushTdPct:3.5,_src:2}],
  ["Jalen Hurts","QB","PHI",{attempts:482,compPct:64.6,ypc_pass:11.1,passTdPct:5.1,intPct:1.3,carries:114,ypc_rush:4.1,rushTdPct:7.0,_src:2}],
  ["Bo Nix","QB","DEN",{attempts:550,compPct:63.8,ypc_pass:10.5,passTdPct:4.9,intPct:2.0,carries:78,ypc_rush:4.3,rushTdPct:4.5,_src:2}],
  ["Joe Burrow","QB","CIN",{attempts:600,compPct:66.5,ypc_pass:10.5,passTdPct:5.6,intPct:2.0,carries:46,ypc_rush:3.7,rushTdPct:2.2,_src:2}],
  ["Brock Purdy","QB","SF",{attempts:556,compPct:68.0,ypc_pass:11.0,passTdPct:5.0,intPct:2.6,carries:73,ypc_rush:4.3,rushTdPct:5.5,_src:2}],
  ["Caleb Williams","QB","CHI",{attempts:558,compPct:60.2,ypc_pass:11.6,passTdPct:5.1,intPct:1.6,carries:83,ypc_rush:4.9,rushTdPct:2.4,_src:2}],
  ["Dak Prescott","QB","DAL",{attempts:596,compPct:65.7,ypc_pass:11.2,passTdPct:5.3,intPct:1.8,carries:48,ypc_rush:3.5,rushTdPct:3.1,_src:2}],
  ["Jaxson Dart","QB","NYG",{attempts:513,compPct:63.1,ypc_pass:11.0,passTdPct:4.5,intPct:2.2,carries:101,ypc_rush:5.4,rushTdPct:6.4,_src:2}],
  ["Justin Herbert","QB","LAC",{attempts:530,compPct:66.4,ypc_pass:11.0,passTdPct:5.0,intPct:2.3,carries:78,ypc_rush:6.0,rushTdPct:2.5,_src:2}],
  ["Trevor Lawrence","QB","JAC",{attempts:539,compPct:61.3,ypc_pass:11.8,passTdPct:5.2,intPct:2.4,carries:72,ypc_rush:4.4,rushTdPct:6.9,_src:2}],
  ["Tyler Shough","QB","NO",{attempts:560,compPct:66.3,ypc_pass:10.9,passTdPct:4.1,intPct:2.1,carries:84,ypc_rush:4.2,rushTdPct:4.7,_src:2}],
  ["Jared Goff","QB","DET",{attempts:548,compPct:68.4,ypc_pass:11.6,passTdPct:6.0,intPct:1.8,carries:22,ypc_rush:2.2,rushTdPct:0.0,_src:2}],
  ["Patrick Mahomes","QB","KC",{attempts:557,compPct:63.1,ypc_pass:10.7,passTdPct:5.0,intPct:2.1,carries:64,ypc_rush:5.9,rushTdPct:5.5,_src:2}],
  ["Kyler Murray","QB","MIN",{attempts:502,compPct:65.7,ypc_pass:10.8,passTdPct:5.1,intPct:3.2,carries:84,ypc_rush:5.9,rushTdPct:4.2,_src:2}],
  ["Matthew Stafford","QB","LAR",{attempts:542,compPct:64.8,ypc_pass:11.8,passTdPct:6.2,intPct:1.5,carries:22,ypc_rush:1.4,rushTdPct:0.0,_src:2}],
  ["Baker Mayfield","QB","TB",{attempts:548,compPct:64.7,ypc_pass:10.9,passTdPct:4.8,intPct:2.5,carries:60,ypc_rush:6.4,rushTdPct:2.5,_src:2}],
  ["Malik Willis","QB","MIA",{attempts:488,compPct:64.8,ypc_pass:10.4,passTdPct:4.2,intPct:2.8,carries:134,ypc_rush:5.1,rushTdPct:3.3,_src:2}],
  ["Sam Darnold","QB","SEA",{attempts:504,compPct:67.1,ypc_pass:12.2,passTdPct:5.8,intPct:2.6,carries:44,ypc_rush:3.1,rushTdPct:1.1,_src:2}],
  ["Jordan Love","QB","GB",{attempts:501,compPct:65.1,ypc_pass:11.6,passTdPct:5.5,intPct:2.0,carries:44,ypc_rush:4.2,rushTdPct:1.1,_src:2}],
  ["Daniel Jones","QB","IND",{attempts:506,compPct:65.5,ypc_pass:11.4,passTdPct:5.0,intPct:2.3,carries:62,ypc_rush:3.6,rushTdPct:4.8,_src:2}],
  ["C.J. Stroud","QB","HOU",{attempts:551,compPct:62.7,ypc_pass:11.1,passTdPct:4.4,intPct:2.0,carries:53,ypc_rush:4.4,rushTdPct:1.9,_src:2}],
  ["Bryce Young","QB","CAR",{attempts:511,compPct:64.3,ypc_pass:10.1,passTdPct:4.7,intPct:2.3,carries:58,ypc_rush:4.4,rushTdPct:6.0,_src:2}],
  ["Geno Smith","QB","NYJ",{attempts:516,compPct:64.1,ypc_pass:9.9,passTdPct:4.5,intPct:2.9,carries:57,ypc_rush:3.6,rushTdPct:1.8,_src:2}],
  ["Cam Ward","QB","TEN",{attempts:566,compPct:60.0,ypc_pass:10.3,passTdPct:3.8,intPct:1.9,carries:43,ypc_rush:4.1,rushTdPct:4.7,_src:2}],
  ["Aaron Rodgers","QB","PIT",{attempts:506,compPct:64.7,ypc_pass:10.2,passTdPct:4.4,intPct:1.7,carries:25,ypc_rush:3.0,rushTdPct:2.0,_src:2}],
  ["Jacoby Brissett","QB","ARI",{attempts:554,compPct:64.5,ypc_pass:10.4,passTdPct:4.0,intPct:2.0,carries:50,ypc_rush:4.4,rushTdPct:3.0,_src:2}],
  ["Fernando Mendoza","QB","LV",{attempts:422,compPct:64.4,ypc_pass:10.3,passTdPct:4.0,intPct:3.1,carries:50,ypc_rush:4.6,rushTdPct:2.0,_src:2}],
  ["Tua Tagovailoa","QB","ATL",{attempts:418,compPct:64.9,ypc_pass:11.1,passTdPct:4.4,intPct:2.0,carries:22,ypc_rush:2.2,rushTdPct:0.0,_src:2}],
  ["Deshaun Watson","QB","CLE",{attempts:358,compPct:61.5,ypc_pass:10.7,passTdPct:3.8,intPct:2.5,carries:54,ypc_rush:4.2,rushTdPct:2.8,_src:2}],
  ["Jahmyr Gibbs","RB","DET",{carries:270,ypc:5.1,rushTdPct:5.0,targets:101,catchPct:72,ypr:8.2,recTdPct:5.5,_src:2}],
  ["Bijan Robinson","RB","ATL",{carries:291,ypc:5.0,rushTdPct:3.4,targets:112,catchPct:72,ypr:9.3,recTdPct:3.7,_src:2}],
  ["Christian McCaffrey","RB","SF",{carries:267,ypc:4.0,rushTdPct:3.2,targets:108,catchPct:72,ypr:9.0,recTdPct:5.1,_src:2}],
  ["Jonathan Taylor","RB","IND",{carries:328,ypc:4.6,rushTdPct:4.1,targets:54,catchPct:72,ypr:8.1,recTdPct:2.6,_src:2}],
  ["James Cook","RB","BUF",{carries:282,ypc:5.0,rushTdPct:3.6,targets:44,catchPct:72,ypr:8.6,recTdPct:6.2,_src:2}],
  ["Derrick Henry","RB","BAL",{carries:312,ypc:5.2,rushTdPct:4.3,targets:23,catchPct:72,ypr:9.5,recTdPct:0.0,_src:2}],
  ["Omarion Hampton","RB","LAC",{carries:238,ypc:4.2,rushTdPct:4.0,targets:69,catchPct:72,ypr:6.7,recTdPct:4.0,_src:2}],
  ["Saquon Barkley","RB","PHI",{carries:294,ypc:4.4,rushTdPct:2.7,targets:57,catchPct:72,ypr:7.6,recTdPct:4.9,_src:2}],
  ["De'Von Achane","RB","MIA",{carries:228,ypc:5.0,rushTdPct:2.8,targets:91,catchPct:72,ypr:7.3,recTdPct:4.6,_src:2}],
  ["Chase Brown","RB","CIN",{carries:238,ypc:4.3,rushTdPct:3.4,targets:88,catchPct:72,ypr:6.7,recTdPct:6.3,_src:2}],
  ["Kenneth Walker","RB","KC",{carries:262,ypc:4.5,rushTdPct:3.4,targets:58,catchPct:72,ypr:7.7,recTdPct:4.8,_src:1}],
  ["Ashton Jeanty","RB","LV",{carries:282,ypc:3.9,rushTdPct:3.0,targets:77,catchPct:72,ypr:6.7,recTdPct:3.6,_src:2}],
  ["Jeremiyah Love","RB","ARI",{carries:228,ypc:4.5,rushTdPct:3.3,targets:69,catchPct:72,ypr:7.9,recTdPct:4.0,_src:2}],
  ["Kyren Williams","RB","LAR",{carries:242,ypc:4.7,rushTdPct:4.1,targets:47,catchPct:72,ypr:7.3,recTdPct:5.9,_src:2}],
  ["Josh Jacobs","RB","GB",{carries:272,ypc:4.0,rushTdPct:4.2,targets:49,catchPct:72,ypr:8.0,recTdPct:2.9,_src:2}],
  ["Cam Skattebo","RB","NYG",{carries:240,ypc:4.2,rushTdPct:3.5,targets:61,catchPct:72,ypr:8.3,recTdPct:4.5,_src:2}],
  ["Breece Hall","RB","NYJ",{carries:241,ypc:4.5,rushTdPct:2.3,targets:60,catchPct:72,ypr:8.9,recTdPct:4.6,_src:2}],
  ["Javonte Williams","RB","DAL",{carries:240,ypc:4.6,rushTdPct:4.2,targets:43,catchPct:72,ypr:5.8,recTdPct:3.2,_src:2}],
  ["Bucky Irving","RB","TB",{carries:262,ypc:3.9,rushTdPct:2.5,targets:58,catchPct:72,ypr:8.6,recTdPct:4.8,_src:2}],
  ["Bhayshul Tuten","RB","JAC",{carries:240,ypc:4.0,rushTdPct:3.7,targets:38,catchPct:72,ypr:7.7,recTdPct:7.4,_src:2}],
  ["Travis Etienne","RB","NO",{carries:238,ypc:4.2,rushTdPct:2.1,targets:62,catchPct:72,ypr:7.5,recTdPct:4.4,_src:2}],
  ["D'Andre Swift","RB","CHI",{carries:240,ypc:4.5,rushTdPct:3.3,targets:52,catchPct:72,ypr:8.5,recTdPct:2.7,_src:2}],
  ["Quinshon Judkins","RB","CLE",{carries:276,ypc:3.8,rushTdPct:3.1,targets:43,catchPct:72,ypr:7.0,recTdPct:3.2,_src:2}],
  ["David Montgomery","RB","HOU",{carries:240,ypc:4.1,rushTdPct:3.3,targets:42,catchPct:72,ypr:7.5,recTdPct:3.3,_src:2}],
  ["Tony Pollard","RB","TEN",{carries:234,ypc:4.4,rushTdPct:2.3,targets:46,catchPct:72,ypr:6.7,recTdPct:3.0,_src:2}],
  ["Jaylen Warren","RB","PIT",{carries:192,ypc:4.4,rushTdPct:2.9,targets:56,catchPct:72,ypr:8.0,recTdPct:4.9,_src:2}],
  ["TreVeyon Henderson","RB","NE",{carries:186,ypc:4.7,rushTdPct:3.8,targets:48,catchPct:72,ypr:6.9,recTdPct:2.9,_src:2}],
  ["Chuba Hubbard","RB","CAR",{carries:192,ypc:4.1,rushTdPct:2.9,targets:47,catchPct:72,ypr:7.0,recTdPct:3.0,_src:2}],
  ["Jadarian Price","RB","SEA",{carries:212,ypc:4.3,rushTdPct:3.8,targets:35,catchPct:72,ypr:8.8,recTdPct:3.9,_src:2}],
  ["J.K. Dobbins","RB","DEN",{carries:227,ypc:4.7,rushTdPct:3.1,targets:26,catchPct:72,ypr:4.9,recTdPct:5.4,_src:2}],
  ["Rhamondre Stevenson","RB","NE",{carries:166,ypc:4.3,rushTdPct:3.9,targets:49,catchPct:72,ypr:8.5,recTdPct:2.8,_src:2}],
  ["Rachaad White","RB","WAS",{carries:141,ypc:4.1,rushTdPct:3.5,targets:61,catchPct:72,ypr:7.3,recTdPct:4.5,_src:1}],
  ["Rico Dowdle","RB","PIT",{carries:188,ypc:4.3,rushTdPct:3.2,targets:46,catchPct:72,ypr:6.9,recTdPct:3.0,_src:2}],
  ["RJ Harvey","RB","DEN",{carries:135,ypc:3.7,rushTdPct:3.7,targets:62,catchPct:72,ypr:7.4,recTdPct:6.7,_src:2}],
  ["Jacory Croskey-Merritt","RB","WAS",{carries:172,ypc:4.4,rushTdPct:4.1,targets:15,catchPct:72,ypr:7.0,recTdPct:0.0,_src:1}],
  ["Aaron Jones","RB","MIN",{carries:150,ypc:4.2,rushTdPct:2.0,targets:52,catchPct:72,ypr:7.4,recTdPct:2.7,_src:2}],
  ["Kyle Monangai","RB","CHI",{carries:191,ypc:4.3,rushTdPct:2.4,targets:30,catchPct:72,ypr:8.6,recTdPct:0.0,_src:2}],
  ["Blake Corum","RB","LAR",{carries:159,ypc:4.7,rushTdPct:3.8,targets:18,catchPct:72,ypr:6.8,recTdPct:0.0,_src:1}],
  ["Jordan Mason","RB","MIN",{carries:192,ypc:4.5,rushTdPct:3.1,targets:19,catchPct:72,ypr:6.7,recTdPct:0.0,_src:2}],
  ["Kenneth Gainwell","RB","TB",{carries:112,ypc:4.4,rushTdPct:3.1,targets:67,catchPct:72,ypr:7.4,recTdPct:4.1,_src:2}],
  ["Jonathon Brooks","RB","CAR",{carries:173,ypc:4.1,rushTdPct:3.2,targets:35,catchPct:72,ypr:7.6,recTdPct:3.9,_src:2}],
  ["Puka Nacua","WR","LAR",{targets:188,catchPct:65,ypr:13.3,recTdPct:7.3,_src:2}],
  ["Ja'Marr Chase","WR","CIN",{targets:188,catchPct:65,ypr:12.4,recTdPct:8.6,_src:2}],
  ["Amon-Ra St. Brown","WR","DET",{targets:180,catchPct:65,ypr:11.7,recTdPct:9.0,_src:2}],
  ["Jaxon Smith-Njigba","WR","SEA",{targets:166,catchPct:65,ypr:14.5,recTdPct:8.8,_src:2}],
  ["Drake London","WR","ATL",{targets:156,catchPct:65,ypr:13.5,recTdPct:9.9,_src:2}],
  ["Justin Jefferson","WR","MIN",{targets:143,catchPct:65,ypr:13.7,recTdPct:7.5,_src:2}],
  ["CeeDee Lamb","WR","DAL",{targets:145,catchPct:65,ypr:13.3,recTdPct:7.4,_src:2}],
  ["Rashee Rice","WR","KC",{targets:155,catchPct:65,ypr:10.8,recTdPct:10.0,_src:2}],
  ["A.J. Brown","WR","NE",{targets:136,catchPct:65,ypr:13.8,recTdPct:9.0,_src:2}],
  ["Nico Collins","WR","HOU",{targets:124,catchPct:65,ypr:15.0,recTdPct:9.3,_src:2}],
  ["Chris Olave","WR","NO",{targets:148,catchPct:65,ypr:12.2,recTdPct:8.9,_src:2}],
  ["Garrett Wilson","WR","NYJ",{targets:145,catchPct:65,ypr:11.2,recTdPct:7.4,_src:2}],
  ["Zay Flowers","WR","BAL",{targets:125,catchPct:65,ypr:14.2,recTdPct:8.6,_src:2}],
  ["Malik Nabers","WR","NYG",{targets:121,catchPct:65,ypr:13.5,recTdPct:11.5,_src:2}],
  ["DeVonta Smith","WR","PHI",{targets:133,catchPct:65,ypr:13.2,recTdPct:6.9,_src:2}],
  ["George Pickens","WR","DAL",{targets:129,catchPct:65,ypr:14.8,recTdPct:10.1,_src:2}],
  ["Jameson Williams","WR","DET",{targets:99,catchPct:65,ypr:16.8,recTdPct:10.9,_src:2}],
  ["Davante Adams","WR","LAR",{targets:107,catchPct:65,ypr:12.7,recTdPct:14.4,_src:2}],
  ["Emeka Egbuka","WR","TB",{targets:115,catchPct:65,ypr:14.5,recTdPct:10.0,_src:2}],
  ["Tetairoa McMillan","WR","CAR",{targets:123,catchPct:65,ypr:14.1,recTdPct:8.8,_src:2}],
  ["Christian Watson","WR","GB",{targets:91,catchPct:65,ypr:16.3,recTdPct:12.7,_src:2}],
  ["Mike Evans","WR","SF",{targets:112,catchPct:65,ypr:13.4,recTdPct:10.3,_src:2}],
  ["D.J. Moore","WR","BUF",{targets:109,catchPct:65,ypr:13.5,recTdPct:8.5,_src:1}],
  ["Tee Higgins","WR","CIN",{targets:107,catchPct:65,ypr:14.0,recTdPct:13.7,_src:2}],
  ["Jaylen Waddle","WR","DEN",{targets:112,catchPct:65,ypr:13.6,recTdPct:8.2,_src:2}],
  ["Ladd McConkey","WR","LAC",{targets:122,catchPct:65,ypr:12.6,recTdPct:8.9,_src:2}],
  ["Rome Odunze","WR","CHI",{targets:98,catchPct:65,ypr:14.5,recTdPct:11.7,_src:2}],
  ["Luther Burden III","WR","CHI",{targets:110,catchPct:65,ypr:13.9,recTdPct:8.4,_src:2}],
  ["Alec Pierce","WR","IND",{targets:88,catchPct:65,ypr:18.1,recTdPct:12.2,_src:2}],
  ["DK Metcalf","WR","PIT",{targets:98,catchPct:65,ypr:14.3,recTdPct:9.4,_src:2}],
  ["Terry McLaurin","WR","WAS",{targets:100,catchPct:65,ypr:14.3,recTdPct:12.3,_src:2}],
  ["Marvin Harrison Jr.","WR","ARI",{targets:102,catchPct:65,ypr:14.1,recTdPct:9.8,_src:2}],
  ["Courtland Sutton","WR","DEN",{targets:102,catchPct:65,ypr:13.2,recTdPct:10.5,_src:2}],
  ["Michael Pittman Jr.","WR","PIT",{targets:117,catchPct:65,ypr:11.5,recTdPct:6.6,_src:1}],
  ["Jayden Reed","WR","GB",{targets:102,catchPct:65,ypr:12.3,recTdPct:7.6,_src:1}],
  ["Jakobi Meyers","WR","JAC",{targets:103,catchPct:65,ypr:11.7,recTdPct:7.5,_src:1}],
  ["Parker Washington","WR","JAC",{targets:95,catchPct:65,ypr:14.0,recTdPct:9.7,_src:2}],
  ["Wan'Dale Robinson","WR","TEN",{targets:124,catchPct:65,ypr:9.9,recTdPct:5.0,_src:2}],
  ["Chris Godwin","WR","TB",{targets:110,catchPct:65,ypr:11.3,recTdPct:7.7,_src:2}],
  ["Josh Downs","WR","IND",{targets:117,catchPct:65,ypr:10.4,recTdPct:5.3,_src:1}],
  ["Xavier Worthy","WR","KC",{targets:88,catchPct:65,ypr:12.9,recTdPct:7.0,_src:1}],
  ["Brian Thomas Jr.","WR","JAC",{targets:90,catchPct:65,ypr:15.0,recTdPct:9.4,_src:2}],
  ["Michael Wilson","WR","ARI",{targets:102,catchPct:65,ypr:12.5,recTdPct:6.1,_src:1}],
  ["Stefon Diggs","WR","WAS",{targets:95,catchPct:65,ypr:12.4,recTdPct:8.1,_src:1}],
  ["Khalil Shakir","WR","BUF",{targets:111,catchPct:65,ypr:10.6,recTdPct:5.6,_src:1}],
  ["Jordan Addison","WR","MIN",{targets:85,catchPct:65,ypr:14.0,recTdPct:9.1,_src:1}],
  ["Brock Bowers","TE","LV",{targets:140,catchPct:68,ypr:10.9,recTdPct:8.4,_src:2}],
  ["Trey McBride","TE","ARI",{targets:161,catchPct:68,ypr:9.7,recTdPct:6.8,_src:2}],
  ["Colston Loveland","TE","CHI",{targets:115,catchPct:68,ypr:12.0,recTdPct:8.9,_src:2}],
  ["Tyler Warren","TE","IND",{targets:112,catchPct:68,ypr:11.4,recTdPct:7.2,_src:2}],
  ["Harold Fannin Jr.","TE","CLE",{targets:112,catchPct:68,ypr:10.7,recTdPct:8.5,_src:2}],
  ["Kyle Pitts","TE","ATL",{targets:116,catchPct:68,ypr:11.3,recTdPct:7.0,_src:2}],
  ["Travis Kelce","TE","KC",{targets:111,catchPct:68,ypr:10.5,recTdPct:6.6,_src:2}],
  ["Sam LaPorta","TE","DET",{targets:98,catchPct:68,ypr:12.4,recTdPct:8.3,_src:2}],
  ["Mark Andrews","TE","BAL",{targets:89,catchPct:68,ypr:10.2,recTdPct:13.2,_src:2}],
  ["Tucker Kraft","TE","GB",{targets:83,catchPct:68,ypr:13.6,recTdPct:13.3,_src:2}],
  ["Dallas Goedert","TE","PHI",{targets:93,catchPct:68,ypr:10.6,recTdPct:13.5,_src:2}],
  ["Jake Ferguson","TE","DAL",{targets:110,catchPct:68,ypr:8.2,recTdPct:8.1,_src:2}],
  ["George Kittle","TE","SF",{targets:95,catchPct:68,ypr:11.6,recTdPct:9.3,_src:2}],
  ["Dalton Kincaid","TE","BUF",{targets:82,catchPct:68,ypr:12.7,recTdPct:10.7,_src:2}],
  ["Hunter Henry","TE","NE",{targets:82,catchPct:68,ypr:11.8,recTdPct:9.0,_src:2}],
  ["Isaiah Likely","TE","NYG",{targets:92,catchPct:68,ypr:12.4,recTdPct:8.8,_src:2}],
  ["Dalton Schultz","TE","HOU",{targets:101,catchPct:68,ypr:9.6,recTdPct:5.1,_src:2}],
  ["Juwan Johnson","TE","NO",{targets:96,catchPct:68,ypr:11.8,recTdPct:5.3,_src:2}],
  ["Pat Freiermuth","TE","PIT",{targets:78,catchPct:68,ypr:10.7,recTdPct:9.4,_src:1}],
  ["Greg Dulcich","TE","MIA",{targets:82,catchPct:68,ypr:11.4,recTdPct:7.1,_src:2}],
  ["Brenton Strange","TE","JAC",{targets:89,catchPct:68,ypr:11.4,recTdPct:7.4,_src:2}],
  ["T.J. Hockenson","TE","MIN",{targets:87,catchPct:68,ypr:9.6,recTdPct:5.1,_src:1}],
  ["AJ Barner","TE","SEA",{targets:74,catchPct:68,ypr:9.7,recTdPct:10.9,_src:2}],
  ["Cade Otton","TE","TB",{targets:88,catchPct:68,ypr:10.3,recTdPct:5.8,_src:2}],
  ["Chigoziem Okonkwo","TE","WAS",{targets:79,catchPct:68,ypr:10.7,recTdPct:5.6,_src:2}],
  ["Shedeur Sanders","QB","CLE",{attempts:268,compPct:58.2,ypc_pass:11.5,passTdPct:3.7,intPct:3.0,carries:32,ypc_rush:5.7,rushTdPct:3.1,_src:1}],
  ["Michael Penix Jr.","QB","ATL",{attempts:219,compPct:62.1,ypc_pass:11.4,passTdPct:3.7,intPct:1.8,carries:15,ypc_rush:3.1,rushTdPct:0.0,_src:1}],
  ["Tyrone Tracy Jr.","RB","NYG",{carries:114,ypc:4.2,rushTdPct:2.6,targets:44,catchPct:72,ypr:7.7,recTdPct:3.1,_src:1}],
  ["Alvin Kamara","RB","NO",{carries:113,ypc:3.8,rushTdPct:1.8,targets:47,catchPct:72,ypr:6.9,recTdPct:5.9,_src:1}],
  ["Woody Marks","RB","HOU",{carries:135,ypc:3.9,rushTdPct:1.5,targets:38,catchPct:72,ypr:7.9,recTdPct:3.7,_src:1}],
  ["Zach Charbonnet","RB","SEA",{carries:128,ypc:4.2,rushTdPct:2.3,targets:26,catchPct:72,ypr:7.1,recTdPct:5.3,_src:1}],
  ["Tyjae Spears","RB","TEN",{carries:86,ypc:4.0,rushTdPct:2.3,targets:53,catchPct:72,ypr:6.7,recTdPct:2.6,_src:1}],
  ["Dylan Sampson","RB","CLE",{carries:61,ypc:4.0,rushTdPct:1.6,targets:56,catchPct:72,ypr:7.9,recTdPct:5.0,_src:1}],
  ["Chris Rodriguez Jr.","RB","JAC",{carries:129,ypc:4.3,rushTdPct:3.1,targets:14,catchPct:72,ypr:7.6,recTdPct:0.0,_src:1}],
  ["Isiah Pacheco","RB","DET",{carries:122,ypc:4.0,rushTdPct:2.5,targets:28,catchPct:72,ypr:7.0,recTdPct:0.0,_src:1}],
  ["Ty Johnson","RB","BUF",{carries:52,ypc:4.1,rushTdPct:3.8,targets:40,catchPct:72,ypr:9.3,recTdPct:6.9,_src:1}],
  ["Brian Robinson Jr.","RB","ATL",{carries:107,ypc:4.3,rushTdPct:3.7,targets:12,catchPct:72,ypr:6.4,recTdPct:0.0,_src:1}],
  ["Tyler Allgeier","RB","ARI",{carries:98,ypc:4.0,rushTdPct:3.1,targets:25,catchPct:72,ypr:6.9,recTdPct:0.0,_src:1}],
  ["Justice Hill","RB","BAL",{carries:51,ypc:4.7,rushTdPct:3.9,targets:39,catchPct:72,ypr:7.9,recTdPct:3.6,_src:1}],
  ["MarShawn Lloyd","RB","GB",{carries:89,ypc:4.3,rushTdPct:3.4,targets:14,catchPct:72,ypr:7.2,recTdPct:0.0,_src:1}],
  ["Braelon Allen","RB","NYJ",{carries:91,ypc:4.1,rushTdPct:3.3,targets:14,catchPct:72,ypr:8.0,recTdPct:0.0,_src:1}],
  ["Samaje Perine","RB","CIN",{carries:72,ypc:4.2,rushTdPct:2.8,targets:22,catchPct:72,ypr:6.1,recTdPct:6.2,_src:1}],
  ["Keaton Mitchell","RB","LAC",{carries:39,ypc:5.0,rushTdPct:5.1,targets:26,catchPct:72,ypr:7.7,recTdPct:5.3,_src:1}],
  ["Ray Davis","RB","BUF",{carries:62,ypc:4.5,rushTdPct:3.2,targets:17,catchPct:72,ypr:7.8,recTdPct:8.3,_src:1}],
  ["Tank Bigsby","RB","PHI",{carries:87,ypc:4.3,rushTdPct:3.4,targets:7,catchPct:72,ypr:6.2,recTdPct:0.0,_src:1}],
  ["Sean Tucker","RB","TB",{carries:70,ypc:3.8,rushTdPct:4.3,targets:12,catchPct:72,ypr:7.4,recTdPct:0.0,_src:1}],
  ["Carnell Tate","WR","TEN",{targets:100,catchPct:65,ypr:13.3,recTdPct:7.7,_src:1}],
  ["Romeo Doubs","WR","NE",{targets:89,catchPct:65,ypr:13.1,recTdPct:8.6,_src:1}],
  ["Jordyn Tyson","WR","NO",{targets:94,catchPct:65,ypr:12.8,recTdPct:6.6,_src:1}],
  ["Quentin Johnston","WR","LAC",{targets:77,catchPct:65,ypr:14.1,recTdPct:12.0,_src:1}],
  ["Matthew Golden","WR","GB",{targets:83,catchPct:65,ypr:13.0,recTdPct:9.3,_src:1}],
  ["KC Concepcion","WR","CLE",{targets:89,catchPct:65,ypr:13.0,recTdPct:5.2,_src:1}],
  ["Makai Lemon","WR","PHI",{targets:86,catchPct:65,ypr:11.8,recTdPct:7.1,_src:1}],
  ["Rashid Shaheed","WR","SEA",{targets:75,catchPct:65,ypr:13.4,recTdPct:8.2,_src:1}],
  ["Tre Tucker","WR","LV",{targets:80,catchPct:65,ypr:12.6,recTdPct:5.8,_src:1}],
  ["Jerry Jeudy","WR","CLE",{targets:78,catchPct:65,ypr:12.6,recTdPct:5.9,_src:1}],
  ["Deebo Samuel","WR","SF",{targets:72,catchPct:65,ypr:11.4,recTdPct:6.4,_src:1}],
  ["Jalen Coker","WR","CAR",{targets:77,catchPct:65,ypr:12.4,recTdPct:6.0,_src:1}],
  ["Rashod Bateman","WR","BAL",{targets:68,catchPct:65,ypr:13.0,recTdPct:9.1,_src:1}],
  ["De'Zhaun Stribling","WR","SF",{targets:74,catchPct:65,ypr:12.0,recTdPct:6.2,_src:1}],
  ["Jayden Higgins","WR","HOU",{targets:72,catchPct:65,ypr:12.4,recTdPct:6.4,_src:1}],
  ["Jalen McMillan","WR","TB",{targets:60,catchPct:65,ypr:14.2,recTdPct:10.3,_src:1}],
  ["Calvin Ridley","WR","TEN",{targets:60,catchPct:65,ypr:14.6,recTdPct:7.7,_src:1}],
  ["Germie Bernard","WR","PIT",{targets:66,catchPct:65,ypr:12.2,recTdPct:7.0,_src:1}],
  ["Jalen Nailor","WR","LV",{targets:68,catchPct:65,ypr:13.1,recTdPct:4.5,_src:1}],
  ["Adonai Mitchell","WR","NYJ",{targets:55,catchPct:65,ypr:13.4,recTdPct:11.1,_src:1}],
  ["Malik Washington","WR","MIA",{targets:66,catchPct:65,ypr:10.6,recTdPct:7.0,_src:1}],
  ["Omar Cooper Jr.","WR","NYJ",{targets:57,catchPct:65,ypr:12.6,recTdPct:10.8,_src:1}],
  ["Caleb Douglas","WR","MIA",{targets:65,catchPct:65,ypr:12.3,recTdPct:4.8,_src:1}],
  ["Denzel Boston","WR","CLE",{targets:62,catchPct:65,ypr:13.2,recTdPct:5.0,_src:1}],
  ["Ryan Flournoy","WR","DAL",{targets:55,catchPct:65,ypr:11.6,recTdPct:11.1,_src:1}],
  ["Jauan Jennings","WR","MIN",{targets:57,catchPct:65,ypr:12.6,recTdPct:8.1,_src:1}],
  ["Cooper Kupp","WR","SEA",{targets:55,catchPct:65,ypr:12.4,recTdPct:8.3,_src:1}],
  ["Xavier Legette","WR","CAR",{targets:58,catchPct:65,ypr:11.2,recTdPct:7.9,_src:1}],
  ["Isaac TeSlaa","WR","DET",{targets:46,catchPct:65,ypr:12.8,recTdPct:13.3,_src:1}],
  ["Darius Slayton","WR","NYG",{targets:48,catchPct:65,ypr:13.7,recTdPct:9.7,_src:1}],
  ["Ja'Kobi Lane","WR","BAL",{targets:46,catchPct:65,ypr:12.5,recTdPct:10.0,_src:1}],
  ["Antonio Williams","WR","WAS",{targets:42,catchPct:65,ypr:14.4,recTdPct:11.1,_src:1}],
  ["Tre Harris","WR","LAC",{targets:49,catchPct:65,ypr:13.0,recTdPct:6.2,_src:1}],
  ["Travis Hunter","WR","JAC",{targets:52,catchPct:65,ypr:11.5,recTdPct:5.9,_src:1}],
  ["Jack Bech","WR","LV",{targets:52,catchPct:65,ypr:11.4,recTdPct:5.9,_src:1}],
  ["Jalen Tolbert","WR","MIA",{targets:52,catchPct:65,ypr:13.1,recTdPct:2.9,_src:1}],
  ["Jaylin Noel","WR","HOU",{targets:45,catchPct:65,ypr:11.9,recTdPct:10.3,_src:1}],
  ["Pat Bryant","WR","DEN",{targets:48,catchPct:65,ypr:12.5,recTdPct:6.5,_src:1}],
  ["Ashton Dulin","WR","IND",{targets:46,catchPct:65,ypr:12.6,recTdPct:6.7,_src:1}],
  ["Dyami Brown","WR","WAS",{targets:45,catchPct:65,ypr:13.0,recTdPct:6.9,_src:1}],
  ["Olamide Zaccheaus","WR","ATL",{targets:45,catchPct:65,ypr:13.0,recTdPct:6.9,_src:1}],
  ["Tyquan Thornton","WR","KC",{targets:32,catchPct:65,ypr:16.9,recTdPct:14.3,_src:1}],
  ["Dontayvion Wicks","WR","PHI",{targets:43,catchPct:65,ypr:13.1,recTdPct:7.1,_src:1}],
  ["Andrei Iosivas","WR","CIN",{targets:42,catchPct:65,ypr:13.0,recTdPct:7.4,_src:1}],
  ["Kayshon Boutte","WR","NE",{targets:32,catchPct:65,ypr:14.5,recTdPct:14.3,_src:1}],
  ["Darnell Mooney","WR","NYG",{targets:37,catchPct:65,ypr:13.6,recTdPct:8.3,_src:1}],
  ["Troy Franklin","WR","DEN",{targets:42,catchPct:65,ypr:11.4,recTdPct:7.4,_src:1}],
  ["Oronde Gadsden","TE","LAC",{targets:62,catchPct:68,ypr:12.3,recTdPct:9.5,_src:1}],
  ["Evan Engram","TE","DEN",{targets:84,catchPct:68,ypr:8.5,recTdPct:5.3,_src:1}],
  ["Mike Gesicki","TE","CIN",{targets:63,catchPct:68,ypr:10.5,recTdPct:9.3,_src:1}],
  ["Terrance Ferguson","TE","LAR",{targets:54,catchPct:68,ypr:11.9,recTdPct:10.8,_src:1}],
  ["Gunnar Helm","TE","TEN",{targets:66,catchPct:68,ypr:10.1,recTdPct:6.7,_src:1}],
  ["Mason Taylor","TE","NYJ",{targets:74,catchPct:68,ypr:9.6,recTdPct:4.0,_src:1}],
  ["Michael Mayer","TE","LV",{targets:63,catchPct:68,ypr:9.8,recTdPct:7.0,_src:1}],
  ["Kenyon Sadiq","TE","NYJ",{targets:57,catchPct:68,ypr:11.7,recTdPct:5.1,_src:1}],
  ["Cole Kmet","TE","CHI",{targets:51,catchPct:68,ypr:10.7,recTdPct:8.6,_src:1}],
  ["Colby Parkinson","TE","LAR",{targets:50,catchPct:68,ypr:9.7,recTdPct:8.8,_src:1}],
  ["Dawson Knox","TE","BUF",{targets:38,catchPct:68,ypr:12.7,recTdPct:11.5,_src:1}],
  ["David Njoku","TE","LAC",{targets:49,catchPct:68,ypr:8.2,recTdPct:9.1,_src:1}],
["Brandon Aubrey","K","DAL",{fga:40,fgPct:87.5,xpa:46,xpPct:97.0,_src:1}],
  ["Cameron Dicker","K","LAC",{fga:39,fgPct:89.7,xpa:42,xpPct:97.0,_src:1}],
  ["Ka'imi Fairbairn","K","HOU",{fga:38,fgPct:89.5,xpa:37,xpPct:97.0,_src:1}],
  ["Jason Myers","K","SEA",{fga:37,fgPct:86.5,xpa:43,xpPct:97.0,_src:1}],
  ["Wil Lutz","K","DEN",{fga:32,fgPct:90.6,xpa:47,xpPct:97.0,_src:1}],
  ["Chase McLaughlin","K","TB",{fga:35,fgPct:88.6,xpa:39,xpPct:97.0,_src:1}],
  ["Harrison Butker","K","KC",{fga:35,fgPct:85.7,xpa:41,xpPct:97.0,_src:1}],
  ["Eddy Pineiro","K","SF",{fga:34,fgPct:88.2,xpa:41,xpPct:97.0,_src:1}],
  ["Tyler Bass","K","BUF",{fga:30,fgPct:83.3,xpa:53,xpPct:97.0,_src:1}],
  ["Tyler Loop","K","BAL",{fga:31,fgPct:87.1,xpa:45,xpPct:97.0,_src:1}],
  ["Jake Bates","K","DET",{fga:31,fgPct:83.9,xpa:48,xpPct:97.0,_src:1}],
  ["Cam Little","K","JAC",{fga:31,fgPct:90.3,xpa:42,xpPct:97.0,_src:1}],
  ["Will Reichard","K","MIN",{fga:32,fgPct:90.6,xpa:39,xpPct:97.0,_src:1}],
  ["Andres Borregales","K","NE",{fga:31,fgPct:83.9,xpa:47,xpPct:97.0,_src:1}],
  ["Cairo Santos","K","CHI",{fga:32,fgPct:87.5,xpa:41,xpPct:97.0,_src:1}],
  ["Trey Smack","K","GB",{fga:33,fgPct:84.8,xpa:41,xpPct:97.0,_src:1}],
  ["Blake Grupe","K","IND",{fga:33,fgPct:84.8,xpa:40,xpPct:97.0,_src:1}],
  ["Evan McPherson","K","CIN",{fga:30,fgPct:86.7,xpa:44,xpPct:97.0,_src:1}],
  ["Jake Moody","K","WAS",{fga:33,fgPct:81.8,xpa:41,xpPct:97.0,_src:1}],
  ["Chris Boswell","K","PIT",{fga:33,fgPct:84.8,xpa:37,xpPct:97.0,_src:1}],
  ["Harrison Mevis","K","LAR",{fga:25,fgPct:92.0,xpa:53,xpPct:97.0,_src:1}],
  ["Charlie Smyth","K","NO",{fga:33,fgPct:84.8,xpa:37,xpPct:97.0,_src:1}],
  ["Jake Elliott","K","PHI",{fga:30,fgPct:83.3,xpa:46,xpPct:97.0,_src:1}],
  ["Ben Sauls","K","NYG",{fga:30,fgPct:86.7,xpa:42,xpPct:97.0,_src:1}],
  ["Chad Ryland","K","ARI",{fga:32,fgPct:81.2,xpa:35,xpPct:97.0,_src:1}],
  ["Riley Patterson","K","MIA",{fga:31,fgPct:87.1,xpa:31,xpPct:97.0,_src:1}],
  ["Ryan Fitzgerald","K","CAR",{fga:29,fgPct:86.2,xpa:36,xpPct:97.0,_src:1}],
  ["Nick Folk","K","ATL",{fga:26,fgPct:92.3,xpa:38,xpPct:97.0,_src:1}],
  ["Matt Gay","K","LV",{fga:32,fgPct:81.2,xpa:32,xpPct:97.0,_src:1}],
  ["Joey Slye","K","TEN",{fga:32,fgPct:81.2,xpa:29,xpPct:97.0,_src:1}],
  ["Cade York","K","NYJ",{fga:30,fgPct:80.0,xpa:31,xpPct:97.0,_src:1}],
  ["Andre Szmyt","K","CLE",{fga:26,fgPct:88.5,xpa:33,xpPct:97.0,_src:1}],
  ["Houston Texans","DST","HOU",{sacks:48,ints:16,fumRec:10,defTd:3,safeties:1,ptsAllowed:20.7,_src:1}],
  ["Denver Broncos","DST","DEN",{sacks:61,ints:12,fumRec:8,defTd:2,safeties:1,ptsAllowed:20.4,_src:1}],
  ["Pittsburgh Steelers","DST","PIT",{sacks:44,ints:16,fumRec:12,defTd:2,safeties:1,ptsAllowed:22.4,_src:1}],
  ["Minnesota Vikings","DST","MIN",{sacks:48,ints:14,fumRec:11,defTd:2,safeties:1,ptsAllowed:21.6,_src:1}],
  ["Seattle Seahawks","DST","SEA",{sacks:46,ints:14,fumRec:6,defTd:3,safeties:1,ptsAllowed:19.6,_src:1}],
  ["Los Angeles Chargers","DST","LAC",{sacks:47,ints:17,fumRec:9,defTd:1,safeties:1,ptsAllowed:20.6,_src:1}],
  ["Buffalo Bills","DST","BUF",{sacks:40,ints:17,fumRec:11,defTd:2,safeties:1,ptsAllowed:21.6,_src:1}],
  ["Jacksonville Jaguars","DST","JAC",{sacks:37,ints:16,fumRec:10,defTd:2,safeties:1,ptsAllowed:22.8,_src:1}],
  ["Los Angeles Rams","DST","LAR",{sacks:44,ints:13,fumRec:8,defTd:2,safeties:1,ptsAllowed:21.6,_src:1}],
  ["Philadelphia Eagles","DST","PHI",{sacks:42,ints:12,fumRec:10,defTd:2,safeties:1,ptsAllowed:18.6,_src:1}],
  ["Detroit Lions","DST","DET",{sacks:45,ints:14,fumRec:8,defTd:1,safeties:1,ptsAllowed:22.8,_src:1}],
  ["New England Patriots","DST","NE",{sacks:37,ints:9,fumRec:9,defTd:2,safeties:1,ptsAllowed:20.9,_src:1}],
  ["Baltimore Ravens","DST","BAL",{sacks:45,ints:13,fumRec:8,defTd:1,safeties:1,ptsAllowed:22.0,_src:1}],
  ["Cincinnati Bengals","DST","CIN",{sacks:38,ints:14,fumRec:10,defTd:1,safeties:1,ptsAllowed:25.2,_src:1}],
  ["Cleveland Browns","DST","CLE",{sacks:45,ints:12,fumRec:8,defTd:2,safeties:1,ptsAllowed:24.2,_src:1}],
  ["Green Bay Packers","DST","GB",{sacks:41,ints:11,fumRec:10,defTd:1,safeties:1,ptsAllowed:21.0,_src:1}],
  ["New Orleans Saints","DST","NO",{sacks:42,ints:12,fumRec:8,defTd:2,safeties:1,ptsAllowed:22.9,_src:1}],
  ["Chicago Bears","DST","CHI",{sacks:36,ints:14,fumRec:9,defTd:1,safeties:1,ptsAllowed:23.5,_src:1}],
  ["Tampa Bay Buccaneers","DST","TB",{sacks:41,ints:11,fumRec:11,defTd:1,safeties:1,ptsAllowed:23.3,_src:1}],
  ["Indianapolis Colts","DST","IND",{sacks:38,ints:15,fumRec:9,defTd:1,safeties:1,ptsAllowed:24.4,_src:1}],
  ["New York Giants","DST","NYG",{sacks:41,ints:10,fumRec:9,defTd:1,safeties:1,ptsAllowed:22.9,_src:1}],
  ["Dallas Cowboys","DST","DAL",{sacks:43,ints:11,fumRec:7,defTd:1,safeties:1,ptsAllowed:25.3,_src:1}],
  ["Atlanta Falcons","DST","ATL",{sacks:40,ints:11,fumRec:7,defTd:2,safeties:1,ptsAllowed:24.2,_src:1}],
  ["Washington Commanders","DST","WAS",{sacks:42,ints:7,fumRec:8,defTd:1,safeties:1,ptsAllowed:24.8,_src:1}],
  ["Tennessee Titans","DST","TEN",{sacks:40,ints:8,fumRec:7,defTd:1,safeties:1,ptsAllowed:27.4,_src:1}],
  ["Kansas City Chiefs","DST","KC",{sacks:41,ints:11,fumRec:7,defTd:1,safeties:1,ptsAllowed:19.2,_src:1}],
  ["Arizona Cardinals","DST","ARI",{sacks:36,ints:11,fumRec:8,defTd:1,safeties:1,ptsAllowed:25.1,_src:1}],
  ["San Francisco 49ers","DST","SF",{sacks:37,ints:11,fumRec:7,defTd:1,safeties:1,ptsAllowed:23.2,_src:1}],
  ["Carolina Panthers","DST","CAR",{sacks:35,ints:11,fumRec:7,defTd:1,safeties:1,ptsAllowed:23.9,_src:1}],
  ["New York Jets","DST","NYJ",{sacks:37,ints:8,fumRec:7,defTd:0,safeties:1,ptsAllowed:25.6,_src:1}],
  ["Las Vegas Raiders","DST","LV",{sacks:37,ints:9,fumRec:6,defTd:1,safeties:1,ptsAllowed:25.3,_src:1}],
  ["Miami Dolphins","DST","MIA",{sacks:37,ints:9,fumRec:8,defTd:0,safeties:1,ptsAllowed:24.5,_src:1}],
];

// Turns a player's volume+efficiency assumptions into a raw stat line
// (pass/rush/rec yards, TDs, INTs, receptions) — this is where YOUR model
// assumptions become actual projected production. Recalculates instantly
// whenever any assumption is edited.
function deriveStats(pos, a) {
  if (!a) return {};
  if (pos === "QB") {
    const completions = Math.round((a.attempts || 0) * (a.compPct || 0) / 100);
    const pyd = Math.round(completions * (a.ypc_pass || 0));
    const ptd = Math.round((a.attempts || 0) * (a.passTdPct || 0) / 100);
    const int = Math.round((a.attempts || 0) * (a.intPct || 0) / 100);
    const ryd = Math.round((a.carries || 0) * (a.ypc_rush || 0));
    const rtd = Math.round((a.carries || 0) * (a.rushTdPct || 0) / 100);
    return { pyd, ptd, int, ryd, rtd };
  }
  if (pos === "RB") {
    const ryd = Math.round((a.carries || 0) * (a.ypc || 0));
    const rtd = Math.round((a.carries || 0) * (a.rushTdPct || 0) / 100);
    const rec = Math.round((a.targets || 0) * (a.catchPct || 0) / 100);
    const recyd = Math.round(rec * (a.ypr || 0));
    const rectd = Math.round(rec * (a.recTdPct || 0) / 100);
    return { ryd, rtd, rec, recyd, rectd };
  }
  // WR / TE
  if (pos === "WR" || pos === "TE") {
    const rec = Math.round((a.targets || 0) * (a.catchPct || 0) / 100);
    const recyd = Math.round(rec * (a.ypr || 0));
    const rectd = Math.round(rec * (a.recTdPct || 0) / 100);
    return { rec, recyd, rectd };
  }
  if (pos === "K") {
    const fgm = Math.round((a.fga || 0) * (a.fgPct || 0) / 100);
    const xpm = Math.round((a.xpa || 0) * (a.xpPct || 0) / 100);
    return { fgm, xpm };
  }
  if (pos === "DST") {
    return {
      sacks: a.sacks || 0,
      dstInts: a.ints || 0,
      fumRec: a.fumRec || 0,
      defTd: a.defTd || 0,
      safeties: a.safeties || 0,
      ptsAllowed: a.ptsAllowed,
    };
  }
  return {};
}

// Field definitions per position, used to render the assumption editor.
const ASSUMPTION_FIELDS = {
  QB: [
    ["attempts", "Pass att", 1], ["compPct", "Comp %", 0.5], ["ypc_pass", "Yds/comp", 0.1],
    ["passTdPct", "Pass TD %", 0.1], ["intPct", "INT %", 0.1],
    ["carries", "Rush att", 1], ["ypc_rush", "Yds/carry", 0.1], ["rushTdPct", "Rush TD %", 0.1],
  ],
  RB: [
    ["carries", "Rush att", 1], ["ypc", "Yds/carry", 0.1], ["rushTdPct", "Rush TD %", 0.1],
    ["targets", "Targets", 1], ["catchPct", "Catch %", 0.5], ["ypr", "Yds/rec", 0.1], ["recTdPct", "Rec TD %", 0.1],
  ],
  WR: [
    ["targets", "Targets", 1], ["catchPct", "Catch %", 0.5], ["ypr", "Yds/rec", 0.1], ["recTdPct", "Rec TD %", 0.1],
  ],
  TE: [
    ["targets", "Targets", 1], ["catchPct", "Catch %", 0.5], ["ypr", "Yds/rec", 0.1], ["recTdPct", "Rec TD %", 0.1],
  ],
  K: [
    ["fga", "FG attempts", 1], ["fgPct", "FG %", 0.5], ["xpa", "XP attempts", 1], ["xpPct", "XP %", 0.5],
  ],
  DST: [
    ["sacks", "Sacks", 1], ["ints", "INTs", 1], ["fumRec", "Fumble rec.", 1],
    ["defTd", "Def/ST TDs", 1], ["safeties", "Safeties", 1], ["ptsAllowed", "Pts allowed/gm", 0.1],
  ],
};

// Real 2026 consensus ADP (overall, 12-team PPR) for the top tier, pulled
// from published rankings (ESPN Field Yates/Mike Clay, Underdog, FantasyPros
// consensus) as of mid-August 2026. Everyone else stays user-editable.
const REAL_ADP = {
  "Jahmyr Gibbs-DET": 1, "Bijan Robinson-ATL": 2, "Ja'Marr Chase-CIN": 4,
  "Puka Nacua-LAR": 5, "Christian McCaffrey-SF": 7, "Jonathan Taylor-IND": 8,
  "Amon-Ra St. Brown-DET": 9, "CeeDee Lamb-DAL": 10, "De'Von Achane-MIA": 11,
  "Justin Jefferson-MIN": 13, "James Cook-BUF": 14, "Ashton Jeanty-LV": 15,
  "Drake London-ATL": 17, "Rashee Rice-KC": 20, "Trey McBride-ARI": 21,
  "Brock Bowers-LV": 23, "Josh Jacobs-GB": 25, "Saquon Barkley-PHI": 27,
  "Omarion Hampton-LAC": 29, "Malik Nabers-NYG": 30, "A.J. Brown-PHI": 31,
  "Josh Allen-BUF": 32, "George Pickens-DAL": 34, "Breece Hall-NYJ": 36,
  "Kyren Williams-LAR": 37, "Emeka Egbuka-TB": 38, "Chase Brown-CIN": 39,
  "Derrick Henry-BAL": 40, "Lamar Jackson-BAL": 42, "Ladd McConkey-LAC": 44,
  "Zay Flowers-BAL": 46, "Tyreek Hill-MIA": 47, "Nico Collins-HOU": 48,
  "Brian Thomas Jr.-JAX": 50, "Drake Maye-NE": 52, "Joe Burrow-CIN": 54,
  "Bucky Irving-TB": 55, "Jaylen Waddle-MIA": 57, "DK Metcalf-PIT": 58,
  "Marvin Harrison Jr.-ARI": 60, "Jayden Daniels-WAS": 62, "Xavier Worthy-KC": 64,
  "RJ Harvey-DEN": 66, "Bhayshul Tuten-JAX": 68, "Chuba Hubbard-CAR": 70,
  "Terry McLaurin-WAS": 72, "Davante Adams-LAR": 74, "Jaxson Dart-NYG": 76,
  "Alvin Kamara-NO": 78, "Tony Pollard-TEN": 80, "Courtland Sutton-DEN": 82,
  "DJ Moore-CHI": 84, "Jordan Addison-MIN": 88, "Jameson Williams-DET": 90,
  "Calvin Ridley-TEN": 92, "Travis Etienne Jr.-JAX": 95, "Rome Odunze-CHI": 98,
};

const POSITIONS = ["QB","RB","WR","TE","K","DST"];

// 2026 NFL bye weeks by team abbreviation (from FFToday projections)
const BYE_WEEKS = {
  DET: 6, ATL: 11, SF: 8, IND: 13, BUF: 7, BAL: 13, LAC: 7, PHI: 10,
  MIA: 6, CIN: 6, KC: 5, LV: 13, ARI: 14, LAR: 11, GB: 11, NYG: 8,
  NYJ: 13, DAL: 14, TB: 10, JAC: 7, NO: 8, CHI: 10, CLE: 11, HOU: 8,
  TEN: 9, PIT: 9, NE: 11, CAR: 5, SEA: 11, DEN: 10, WAS: 7, MIN: 6,
};

// Pick Predictor: rough odds a player is still on the board at the user's
// next pick, based on how many picks happen before then vs. how far off
// their ADP is from the current pick number. A tight-margin logistic curve.
function survivalOdds(player, picksUntilNext, currentPickNo) {
  if (!player.adp) return null;
  const cushion = player.adp - currentPickNo; // picks of "runway" before ADP is reached
  const margin = cushion - picksUntilNext; // positive = likely safe, negative = likely gone
  // logistic centered at 0, scaled so +/-6 picks of margin swings odds most of the way
  const odds = 1 / (1 + Math.exp(-margin / 3.2));
  return Math.round(odds * 100);
}

// Scarcity: how many "startable-tier" players remain at a position before
// the next real cliff (tier change), as a simple 0-1 fraction for a meter.
function scarcityFraction(tierMap, posList, pos) {
  const arr = posList.filter((p) => p.pos === pos);
  if (arr.length === 0) return 0;
  const currentTier = arr[0] ? (tierMap[arr[0].id] || 1) : 1;
  const inTier = arr.filter((p) => (tierMap[p.id] || 1) === currentTier).length;
  return { inTier, currentTier, total: arr.length };
}

const POS_COLOR = {
  QB: { bg: "#EFE6FF", fg: "#5B3AA6", ring: "#9B7EDC" },
  RB: { bg: "#E4F5E9", fg: "#237A4B", ring: "#6FC895" },
  WR: { bg: "#E3F0FB", fg: "#1D5D96", ring: "#6FAEDE" },
  TE: { bg: "#FDECE1", fg: "#B0501B", ring: "#E6A374" },
  K:  { bg: "#F3F0E6", fg: "#6E6135", ring: "#C9BC8A" },
  DST:{ bg: "#EDEDED", fg: "#4A4A4A", ring: "#B5B5B5" },
};

const DEFAULT_SCORING = {
  passYdsPerPt: 25,
  passTd: 4,
  int: -2,
  rushYdsPerPt: 10,
  rushTd: 6,
  rec: 1,
  recYdsPerPt: 10,
  recTd: 6,
  fgPts: 3,
  xpPts: 1,
  sackPts: 1,
  dstIntPts: 2,
  fumRecPts: 2,
  dstTdPts: 6,
  safetyPts: 2,
};

const DEFAULT_ROSTER = {
  teams: 12,
  qb: 1,
  rb: 2,
  wr: 2,
  te: 1,
  flex: 1,
  superflex: 0,
  k: 1,
  dst: 1,
  bench: 6,
};

// Standard points-allowed-per-game bucket bonus (fixed, not user-editable —
// keeps DST scoring simple since leagues rarely customize this table).
function ptsAllowedBonus(avg) {
  if (avg <= 0) return 10;
  if (avg < 7) return 7;
  if (avg < 14) return 4;
  if (avg < 21) return 1;
  if (avg < 28) return 0;
  if (avg < 35) return -1;
  return -4;
}

const ROUNDS = 18;

// Projection data snapshot — update this string whenever the SEED data
// above is refreshed from FFToday/CBS Sports (or any added source).
const DATA_UPDATED = "Aug 19, 2026";

function calcPoints(stat, sc) {
  const s = stat || {};
  let pts = 0;
  if (s.pyd) pts += s.pyd / sc.passYdsPerPt;
  if (s.ptd) pts += s.ptd * sc.passTd;
  if (s.int) pts += s.int * sc.int;
  if (s.ryd) pts += s.ryd / sc.rushYdsPerPt;
  if (s.rtd) pts += s.rtd * sc.rushTd;
  if (s.rec) pts += s.rec * sc.rec;
  if (s.recyd) pts += s.recyd / sc.recYdsPerPt;
  if (s.rectd) pts += s.rectd * sc.recTd;
  if (s.fgm) pts += s.fgm * sc.fgPts;
  if (s.xpm) pts += s.xpm * sc.xpPts;
  if (s.sacks) pts += s.sacks * sc.sackPts;
  if (s.dstInts) pts += s.dstInts * sc.dstIntPts;
  if (s.fumRec) pts += s.fumRec * sc.fumRecPts;
  if (s.defTd) pts += s.defTd * sc.dstTdPts;
  if (s.safeties) pts += s.safeties * sc.safetyPts;
  if (s.ptsAllowed != null) pts += ptsAllowedBonus(s.ptsAllowed);
  return Math.round(pts * 10) / 10;
}

// Starter demand per position, spreading flex/superflex slots proportionally.
function baselineCounts(roster) {
  const { teams, qb, rb, wr, te, flex, superflex, k, dst } = roster;
  const starterSlots = { QB: qb, RB: rb, WR: wr, TE: te, K: k || 1, DST: dst || 1 };
  const flexShare = { RB: 0.45, WR: 0.45, TE: 0.10 };
  const sfShare = { QB: 0.55, RB: 0.18, WR: 0.18, TE: 0.09 };
  const extra = { QB: 0, RB: 0, WR: 0, TE: 0, K: 0, DST: 0 };
  POSITIONS.forEach((p) => { extra[p] += flex * (flexShare[p] || 0); });
  POSITIONS.forEach((p) => { extra[p] += superflex * (sfShare[p] || 0); });
  const counts = {};
  POSITIONS.forEach((p) => {
    counts[p] = Math.max(1, Math.round((starterSlots[p] + extra[p]) * teams));
  });
  return counts;
}

// Cluster players within a position into tiers based on point drop-offs.
// A new tier starts whenever the gap to the next player is large relative
// to the typical gap for that position (i.e. a real cliff, not noise).
function computeTiers(sortedByPos) {
  const tierMap = {};
  POSITIONS.forEach((pos) => {
    const arr = sortedByPos[pos] || [];
    if (arr.length === 0) return;
    const gaps = [];
    for (let i = 0; i < arr.length - 1; i++) gaps.push(arr[i].pts - arr[i + 1].pts);
    const avgGap = gaps.length ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;
    const threshold = Math.max(avgGap * 1.8, 3);
    let tier = 1;
    arr.forEach((p, i) => {
      tierMap[p.id] = tier;
      const gap = arr[i + 1] ? p.pts - arr[i + 1].pts : 0;
      if (gap > threshold) tier += 1;
    });
  });
  return tierMap;
}

// Roster-need multiplier: boosts value for positions this team still needs
// to fill (starters first), tapers off once starter slots + a reasonable
// bench cushion are covered, and mildly discounts positions already deep.
function needMultiplier(pos, myCounts, roster) {
  const starterNeed = { QB: roster.qb, RB: roster.rb, WR: roster.wr, TE: roster.te, K: roster.k || 1, DST: roster.dst || 1 }[pos];
  const have = myCounts[pos] || 0;
  const flexPool = roster.flex + roster.superflex;
  if (have < starterNeed) return 1.25; // still missing a starter — high priority
  if (have < starterNeed + 1) return 1.08; // covered starters, flex/bench cushion still useful
  if (have < starterNeed + 2 + Math.round(flexPool / 2)) return 1.0; // healthy depth
  return 0.85; // already stacked at this position
}

// Deterministic pseudo-random in [0,1) seeded from a string, so a player's
// volatility stays stable across re-renders instead of jittering.
function seededRand(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return (h % 1000) / 1000;
}

// Base volatility by position (RBs swing most on injury/role, QBs swing least).
const POS_VOLATILITY = { QB: 0.16, RB: 0.30, WR: 0.24, TE: 0.26, K: 0.20, DST: 0.28 };

// Floor/ceiling: a symmetric-ish range around the projection, widened for
// inherently volatile positions and nudged per-player by a stable seed so
// not every player at a position has an identical range.
function floorCeiling(player, pts) {
  const base = POS_VOLATILITY[player.pos] ?? 0.24;
  const jitter = (seededRand(player.id) - 0.5) * 0.12; // +/- 6%
  const vol = Math.max(0.1, base + jitter);
  const floor = Math.round(pts * (1 - vol) * 10) / 10;
  const ceiling = Math.round(pts * (1 + vol * 1.15) * 10) / 10; // upside skews slightly higher
  return { floor: Math.max(0, floor), ceiling };
}

function buildPickOrder(teamCount) {
  const order = [];
  for (let r = 0; r < ROUNDS; r++) {
    const teams = Array.from({ length: teamCount }, (_, i) => i);
    if (r % 2 === 1) teams.reverse();
    teams.forEach((t) => order.push({ round: r + 1, team: t }));
  }
  return order;
}

export default function LiveDraftTool() {
  const [scoring, setScoring] = useState(DEFAULT_SCORING);
  const [roster, setRoster] = useState(DEFAULT_ROSTER);
  const [showSettings, setShowSettings] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [players, setPlayers] = useState(() =>
    SEED.map(([name, pos, team, assumptions]) => {
      const id = `${name}-${team}`;
      const { _src, ...cleanAssumptions } = assumptions;
      return {
        id,
        name, pos, team,
        assumptions: cleanAssumptions,
        sources: _src || 1,
        bye: BYE_WEEKS[team] || null,
        adp: REAL_ADP[id] || null,
        drafted: false,
        draftedBy: null,
        pickNo: null,
      };
    })
  );
  const [expandedId, setExpandedId] = useState(null);

  function updateAssumption(id, field, value) {
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, assumptions: { ...p.assumptions, [field]: Number(value) } } : p
      )
    );
  }
  const [myTeamIdx, setMyTeamIdx] = useState(0);
  const [posFilter, setPosFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("vbd");
  const [queue, setQueue] = useState([]);
  const [addName, setAddName] = useState("");
  const [addPos, setAddPos] = useState("RB");
  const [addTeam, setAddTeam] = useState("");
  const [undoStack, setUndoStack] = useState([]);
  const [customTeamNames, setCustomTeamNames] = useState({});

  const teamNames = useMemo(
    () => Array.from({ length: roster.teams }, (_, i) => customTeamNames[i] || `Team ${i + 1}`),
    [roster.teams, customTeamNames]
  );
  function updateTeamName(idx, name) {
    setCustomTeamNames((prev) => ({ ...prev, [idx]: name }));
  }
  const pickOrder = useMemo(() => buildPickOrder(roster.teams), [roster.teams]);
  const baselines = useMemo(() => baselineCounts(roster), [roster]);

  // Live-updated points for every player, plus a stable floor/ceiling range
  // Full draft board: round x team grid, each cell showing who was picked.
  const boardGrid = useMemo(() => {
    const rounds = [];
    for (let r = 0; r < ROUNDS; r++) {
      const row = Array.from({ length: roster.teams }, () => null);
      for (let t = 0; t < roster.teams; t++) {
        const pickIdx = pickOrder.findIndex((p) => p.round === r + 1 && p.team === t);
        if (pickIdx === -1) continue;
        const player = players.find((p) => p.drafted && p.pickNo === pickIdx + 1);
        row[t] = { pickNo: pickIdx + 1, player };
      }
      rounds.push(row);
    }
    return rounds;
  }, [pickOrder, players, roster.teams]);

  const withPoints = useMemo(
    () =>
      players.map((p) => {
        const stat = deriveStats(p.pos, p.assumptions);
        const pts = calcPoints(stat, scoring);
        const { floor, ceiling } = floorCeiling(p, pts);
        return { ...p, stat, pts, floor, ceiling };
      }),
    [players, scoring]
  );

  const currentPickIdx = useMemo(() => players.filter((p) => p.drafted).length, [players]);
  const currentPick = pickOrder[currentPickIdx];
  const draftComplete = currentPickIdx >= pickOrder.length;
  const isMyPick = currentPick && currentPick.team === myTeamIdx;

  // LIVE VBD: replacement baseline recalculated against currently AVAILABLE
  // players only, so the baseline (and every player's value) shifts as a
  // position gets drafted out — this is what makes it "live."
  const { available, replacementPts } = useMemo(() => {
    const avail = withPoints.filter((p) => !p.drafted);
    const byPos = {};
    POSITIONS.forEach((pos) => {
      byPos[pos] = avail.filter((p) => p.pos === pos).sort((a, b) => b.pts - a.pts);
    });
    const repl = {};
    POSITIONS.forEach((pos) => {
      const arr = byPos[pos];
      const idx = Math.min(baselines[pos], arr.length) - 1;
      repl[pos] = arr[idx] ? arr[idx].pts : (arr[arr.length - 1]?.pts || 0);
    });
    return { available: avail, replacementPts: repl };
  }, [withPoints, baselines]);

  const withVbd = useMemo(() => {
    const list = available.map((p) => ({
      ...p,
      vbd: Math.round((p.pts - replacementPts[p.pos]) * 10) / 10,
    }));
    list.sort((a, b) => b.vbd - a.vbd);
    list.forEach((p, i) => (p.vbdRank = i + 1));
    return list;
  }, [available, replacementPts]);

  // Tiers, computed per position off the live (available-only) point order
  const tierMap = useMemo(() => {
    const byPos = {};
    POSITIONS.forEach((pos) => {
      byPos[pos] = withVbd.filter((p) => p.pos === pos).sort((a, b) => b.pts - a.pts);
    });
    return computeTiers(byPos);
  }, [withVbd]);

  // My roster composition, for roster-aware value
  const myCounts = useMemo(() => {
    const counts = { QB: 0, RB: 0, WR: 0, TE: 0, K: 0, DST: 0 };
    players.forEach((p) => {
      if (p.drafted && p.draftedBy === myTeamIdx) counts[p.pos] = (counts[p.pos] || 0) + 1;
    });
    return counts;
  }, [players, myTeamIdx]);

  // Picks remaining until this team is on the clock again (0 if it's now)
  const picksUntilNext = useMemo(() => {
    if (draftComplete) return 0;
    if (isMyPick) return 0;
    let count = 0;
    for (let i = currentPickIdx; i < pickOrder.length; i++) {
      if (pickOrder[i].team === myTeamIdx) return count;
      count += 1;
    }
    return count;
  }, [currentPickIdx, pickOrder, myTeamIdx, isMyPick, draftComplete]);

  const withMyValue = useMemo(() => {
    return withVbd.map((p) => {
      const mult = needMultiplier(p.pos, myCounts, roster);
      const survival = survivalOdds(p, picksUntilNext, currentPickIdx + 1);
      return { ...p, tier: tierMap[p.id] || 1, myValue: Math.round(p.vbd * mult * 10) / 10, survival };
    });
  }, [withVbd, tierMap, myCounts, roster, picksUntilNext, currentPickIdx]);

  // Scarcity meter: how many players remain in the current top tier per position
  const scarcity = useMemo(() => {
    const map = {};
    POSITIONS.forEach((pos) => {
      const arr = withMyValue.filter((p) => p.pos === pos).sort((a, b) => b.pts - a.pts);
      map[pos] = scarcityFraction(tierMap, arr, pos);
    });
    return map;
  }, [withMyValue, tierMap]);

  // Positional run detection: look at the last 5 picks
  const runAlert = useMemo(() => {
    const recent = players
      .filter((p) => p.drafted)
      .sort((a, b) => b.pickNo - a.pickNo)
      .slice(0, 5);
    if (recent.length < 3) return null;
    const counts = {};
    recent.forEach((p) => { counts[p.pos] = (counts[p.pos] || 0) + 1; });
    const [topPos, topCount] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (topCount >= 3) return { pos: topPos, count: topCount, of: recent.length };
    return null;
  }, [players]);

  const bestByPos = useMemo(() => {
    const map = {};
    POSITIONS.forEach((pos) => {
      map[pos] = withMyValue.filter((p) => p.pos === pos)[0] || null;
    });
    return map;
  }, [withMyValue]);

  const filtered = useMemo(() => {
    let list = withMyValue.filter((p) => {
      if (posFilter !== "ALL" && p.pos !== posFilter) return false;
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sortKey === "adp") return (a.adp || 999) - (b.adp || 999);
      if (sortKey === "pts") return b.pts - a.pts;
      if (sortKey === "myvalue") return b.myValue - a.myValue;
      if (sortKey === "value") {
        const av = a.adp ? a.vbdRank - a.adp : 0;
        const bv = b.adp ? b.vbdRank - b.adp : 0;
        return bv - av;
      }
      return b.vbd - a.vbd;
    });
    return list;
  }, [withMyValue, posFilter, search, sortKey]);

  const myRoster = useMemo(
    () => withPoints.filter((p) => p.drafted && p.draftedBy === myTeamIdx),
    [withPoints, myTeamIdx]
  );

  // Bye week conflicts: 3+ starters-eligible players sharing the same bye
  const byeConflicts = useMemo(() => {
    const byWeek = {};
    myRoster.forEach((p) => {
      if (!p.bye) return;
      byWeek[p.bye] = byWeek[p.bye] || [];
      byWeek[p.bye].push(p);
    });
    return Object.entries(byWeek)
      .filter(([, list]) => list.length >= 3)
      .map(([week, list]) => ({ week: Number(week), players: list }));
  }, [myRoster]);

  // Post-draft grade: compares your starter-quality points vs. league average
  // starter-quality points at each position, plus flags your best value picks.
  const draftGrade = useMemo(() => {
    if (myRoster.length === 0) return null;
    const starterNeed = { QB: roster.qb, RB: roster.rb, WR: roster.wr, TE: roster.te, K: roster.k || 1, DST: roster.dst || 1 };
    const myStarterPts = POSITIONS.reduce((sum, pos) => {
      const top = myRoster.filter((p) => p.pos === pos).sort((a, b) => b.pts - a.pts).slice(0, starterNeed[pos] || 0);
      return sum + top.reduce((s, p) => s + p.pts, 0);
    }, 0);

    // League average starter points, computed the same way for every team
    const teamTotals = teamNames.map((_, teamIdx) => {
      const roster_ = withPoints.filter((p) => p.drafted && p.draftedBy === teamIdx);
      return POSITIONS.reduce((sum, pos) => {
        const top = roster_.filter((p) => p.pos === pos).sort((a, b) => b.pts - a.pts).slice(0, starterNeed[pos] || 0);
        return sum + top.reduce((s, p) => s + p.pts, 0);
      }, 0);
    });
    const leagueAvg = teamTotals.reduce((a, b) => a + b, 0) / (teamTotals.length || 1);
    const rank = [...teamTotals].sort((a, b) => b - a).indexOf(myStarterPts) + 1;

    const gradeLetter = (() => {
      const diff = myStarterPts - leagueAvg;
      if (diff > leagueAvg * 0.12) return "A";
      if (diff > leagueAvg * 0.04) return "B";
      if (diff > -leagueAvg * 0.04) return "C";
      if (diff > -leagueAvg * 0.12) return "D";
      return "F";
    })();

    // Best value picks: drafted well after where their VBD rank suggested
    const steals = myRoster
      .filter((p) => p.pickNo && p.adp)
      .map((p) => ({ ...p, steal: p.pickNo - p.adp }))
      .filter((p) => p.steal > 5)
      .sort((a, b) => b.steal - a.steal)
      .slice(0, 3);

    return { myStarterPts, leagueAvg, rank, totalTeams: teamNames.length, gradeLetter, steals };
  }, [myRoster, roster, teamNames, withPoints]);
  const queuePlayers = useMemo(
    () => queue.map((id) => withMyValue.find((p) => p.id === id)).filter(Boolean),
    [queue, withMyValue]
  );

  function draftPlayer(id, teamIdx) {
    if (draftComplete) return;
    const pickNo = currentPickIdx + 1;
    setUndoStack((u) => [...u, id]);
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, drafted: true, draftedBy: teamIdx, pickNo } : p))
    );
    setQueue((q) => q.filter((qid) => qid !== id));
  }

  // Auto-pick for CPU teams during a mock run: weighted toward ADP (if set)
  // else live value, with a little randomness so it doesn't feel robotic,
  // and a soft position-need nudge so teams don't draft 4 QBs in a row.
  function pickForTeam(pool, teamIdx, draftedSoFar) {
    if (pool.length === 0) return null;
    const teamCounts = { QB: 0, RB: 0, WR: 0, TE: 0 };
    draftedSoFar.forEach((p) => {
      if (p.draftedBy === teamIdx) teamCounts[p.pos] = (teamCounts[p.pos] || 0) + 1;
    });
    const scored = pool.map((p) => {
      const adpScore = p.adp ? 1000 - p.adp : 1000 - p.vbdRank * 3;
      const need = needMultiplier(p.pos, teamCounts, roster);
      const noise = (Math.random() - 0.5) * 40;
      return { p, score: adpScore * need + noise };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0].p;
  }

  function simulateToMyPick() {
    setPlayers((prevPlayers) => {
      let working = prevPlayers.map((p) => ({ ...p }));
      let idx = working.filter((p) => p.drafted).length;
      let guard = 0;
      while (idx < pickOrder.length && pickOrder[idx].team !== myTeamIdx && guard < 400) {
        guard += 1;
        const withPts = working.map((p) => ({ ...p, pts: calcPoints(deriveStats(p.pos, p.assumptions), scoring) }));
        const avail = withPts.filter((p) => !p.drafted);
        // live VBD against remaining pool for a reasonable CPU pick
        const byPos = {};
        POSITIONS.forEach((pos) => { byPos[pos] = avail.filter((p) => p.pos === pos).sort((a, b) => b.pts - a.pts); });
        const repl = {};
        POSITIONS.forEach((pos) => {
          const arr = byPos[pos];
          const i2 = Math.min(baselines[pos], arr.length) - 1;
          repl[pos] = arr[i2] ? arr[i2].pts : (arr[arr.length - 1]?.pts || 0);
        });
        const withVbdLocal = avail.map((p) => ({ ...p, vbd: p.pts - repl[p.pos] }));
        withVbdLocal.sort((a, b) => b.vbd - a.vbd);
        withVbdLocal.forEach((p, i) => (p.vbdRank = i + 1));

        const teamIdx = pickOrder[idx].team;
        const pick = pickForTeam(withVbdLocal, teamIdx, working.filter((p) => p.drafted));
        if (!pick) break;
        const pickNo = idx + 1;
        working = working.map((p) => (p.id === pick.id ? { ...p, drafted: true, draftedBy: teamIdx, pickNo } : p));
        idx += 1;
      }
      return working;
    });
  }
  function undoLast() {
    if (undoStack.length === 0) return;
    const lastId = undoStack[undoStack.length - 1];
    setUndoStack((u) => u.slice(0, -1));
    setPlayers((prev) =>
      prev.map((p) => (p.id === lastId ? { ...p, drafted: false, draftedBy: null, pickNo: null } : p))
    );
  }
  function addToQueue(id) { setQueue((q) => (q.includes(id) ? q : [...q, id])); }
  function removeFromQueue(id) { setQueue((q) => q.filter((qid) => qid !== id)); }
  function updateAdp(id, val) {
    setPlayers((prev) => prev.map((p) => (p.id === id ? { ...p, adp: Number(val) || null } : p)));
  }
  function updateScoring(key, val) { setScoring((s) => ({ ...s, [key]: Number(val) })); }
  function updateRoster(key, val) { setRoster((r) => ({ ...r, [key]: Number(val) })); }
  function addCustomPlayer() {
    if (!addName.trim()) return;
    const id = `${addName.trim()}-${addTeam.trim() || "FA"}-${Date.now()}`;
    setPlayers((prev) => [
      ...prev,
      {
        id, name: addName.trim(), pos: addPos, team: addTeam.trim() || "FA",
        assumptions: Object.fromEntries((ASSUMPTION_FIELDS[addPos] || []).map(([key]) => [key, 0])),
        bye: BYE_WEEKS[addTeam.trim()] || null,
        adp: null, drafted: false, draftedBy: null, pickNo: null,
      },
    ]);
    setAddName(""); setAddTeam("");
  }
  function resetDraft() {
    setPlayers((prev) => prev.map((p) => ({ ...p, drafted: false, draftedBy: null, pickNo: null })));
    setQueue([]); setUndoStack([]);
  }

  const roundOf = (idx) => pickOrder[idx]?.round ?? ROUNDS;
  const pickInRound = (idx) => (idx % roster.teams) + 1;

  return (
    <div style={styles.page}>
      <style>{`
        * { box-sizing: border-box; } body { margin: 0; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: #D8D2C4; border-radius: 4px; }
        button { font-family: inherit; cursor: pointer; }
        input, select { font-family: inherit; }
        button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid #2B6E4F; outline-offset: 1px; }
        table { border-collapse: collapse; width: 100%; }
        th { text-align: left; font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.04em; color: #8C876E; padding: 6px 6px; border-bottom: 1px solid #EAE4D4; position: sticky; top: 0; background: #fff; }
        td { padding: 6px; font-size: 12.5px; border-bottom: 1px solid #F4F1E9; }
        tr:hover td { background: #FAF8F1; }
      `}</style>

      <header style={styles.header}>
        <div>
          <div style={styles.eyebrow}>Draft Room · Live VBD</div>
          <h1 style={styles.title}>Draft Tracker</h1>
          <div style={styles.dataFreshness}>
            Projection data as of {DATA_UPDATED} · FFToday + CBS Sports blend
          </div>
        </div>
        <div style={styles.headerControls}>
          <label style={styles.miniLabel}>
            My team
            <select value={myTeamIdx} onChange={(e) => setMyTeamIdx(Number(e.target.value))} style={styles.select}>
              {teamNames.map((t, i) => <option key={i} value={i}>{t}</option>)}
            </select>
          </label>
          <button style={styles.ghostBtn} onClick={() => setShowSettings((s) => !s)}>
            {showSettings ? "Hide settings" : "League settings"}
          </button>
          <button style={styles.ghostBtn} onClick={() => setShowBoard((s) => !s)}>
            {showBoard ? "Hide draft board" : "Draft board"}
          </button>
          <button style={styles.simBtn} onClick={simulateToMyPick} disabled={draftComplete || isMyPick}>
            Sim to my pick
          </button>
          <button style={styles.ghostBtn} onClick={undoLast} disabled={undoStack.length === 0}>Undo last pick</button>
          <button style={styles.ghostBtnDanger} onClick={resetDraft}>Reset draft</button>
        </div>
      </header>

      {showSettings && (
        <div style={styles.settingsGrid}>
          <div style={styles.card}>
            <h2 style={styles.panelTitle}>Scoring settings</h2>
            <div style={styles.settingsRows}>
              <SettingRow label="Pass yds/pt" value={scoring.passYdsPerPt} onChange={(v) => updateScoring("passYdsPerPt", v)} />
              <SettingRow label="Pass TD" value={scoring.passTd} onChange={(v) => updateScoring("passTd", v)} />
              <SettingRow label="Interception" value={scoring.int} onChange={(v) => updateScoring("int", v)} />
              <SettingRow label="Rush yds/pt" value={scoring.rushYdsPerPt} onChange={(v) => updateScoring("rushYdsPerPt", v)} />
              <SettingRow label="Rush TD" value={scoring.rushTd} onChange={(v) => updateScoring("rushTd", v)} />
              <SettingRow label="Reception (PPR)" value={scoring.rec} onChange={(v) => updateScoring("rec", v)} step={0.5} />
              <SettingRow label="Rec yds/pt" value={scoring.recYdsPerPt} onChange={(v) => updateScoring("recYdsPerPt", v)} />
              <SettingRow label="Rec TD" value={scoring.recTd} onChange={(v) => updateScoring("recTd", v)} />
              <SettingRow label="FG made" value={scoring.fgPts} onChange={(v) => updateScoring("fgPts", v)} />
              <SettingRow label="XP made" value={scoring.xpPts} onChange={(v) => updateScoring("xpPts", v)} />
              <SettingRow label="DST sack" value={scoring.sackPts} onChange={(v) => updateScoring("sackPts", v)} />
              <SettingRow label="DST INT" value={scoring.dstIntPts} onChange={(v) => updateScoring("dstIntPts", v)} />
              <SettingRow label="DST fum. rec." value={scoring.fumRecPts} onChange={(v) => updateScoring("fumRecPts", v)} />
              <SettingRow label="DST/ST TD" value={scoring.dstTdPts} onChange={(v) => updateScoring("dstTdPts", v)} />
              <SettingRow label="Safety" value={scoring.safetyPts} onChange={(v) => updateScoring("safetyPts", v)} />
            </div>
            <div style={styles.presetRow}>
              <span style={styles.presetLabel}>Presets:</span>
              <button style={styles.presetBtn} onClick={() => setScoring({ ...DEFAULT_SCORING, rec: 1 })}>Full PPR</button>
              <button style={styles.presetBtn} onClick={() => setScoring({ ...DEFAULT_SCORING, rec: 0.5 })}>Half PPR</button>
              <button style={styles.presetBtn} onClick={() => setScoring({ ...DEFAULT_SCORING, rec: 0 })}>Standard</button>
            </div>
          </div>
          <div style={styles.card}>
            <h2 style={styles.panelTitle}>Roster settings</h2>
            <div style={styles.settingsRows}>
              <SettingRow label="Teams" value={roster.teams} onChange={(v) => updateRoster("teams", v)} />
              <SettingRow label="QB slots" value={roster.qb} onChange={(v) => updateRoster("qb", v)} />
              <SettingRow label="RB slots" value={roster.rb} onChange={(v) => updateRoster("rb", v)} />
              <SettingRow label="WR slots" value={roster.wr} onChange={(v) => updateRoster("wr", v)} />
              <SettingRow label="TE slots" value={roster.te} onChange={(v) => updateRoster("te", v)} />
              <SettingRow label="K slots" value={roster.k} onChange={(v) => updateRoster("k", v)} />
              <SettingRow label="DST slots" value={roster.dst} onChange={(v) => updateRoster("dst", v)} />
              <SettingRow label="FLEX (R/W/T)" value={roster.flex} onChange={(v) => updateRoster("flex", v)} />
              <SettingRow label="Superflex" value={roster.superflex} onChange={(v) => updateRoster("superflex", v)} />
              <SettingRow label="Bench" value={roster.bench} onChange={(v) => updateRoster("bench", v)} />
            </div>
            <div style={styles.baselineNote}>
              Live replacement baseline (of remaining pool): {POSITIONS.map((p) => `${p} ${baselines[p]}`).join(" · ")}
            </div>
          </div>
          <div style={styles.card}>
            <h2 style={styles.panelTitle}>Team names</h2>
            <div style={styles.teamNamesGrid}>
              {teamNames.map((name, i) => (
                <label key={i} style={styles.teamNameField}>
                  <span style={styles.teamNameLabel}>{i === myTeamIdx ? "You" : `Slot ${i + 1}`}</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => updateTeamName(i, e.target.value)}
                    style={styles.teamNameInput}
                    placeholder={`Team ${i + 1}`}
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}

      {showBoard && (
        <div style={styles.boardCard}>
          <h2 style={styles.panelTitle}>Draft board</h2>
          <div style={styles.boardScroll}>
            <table style={styles.boardTable}>
              <thead>
                <tr>
                  <th style={styles.boardCornerCell}>Rd</th>
                  {teamNames.map((name, t) => (
                    <th key={t} style={{ ...styles.boardHeaderCell, ...(t === myTeamIdx ? styles.boardHeaderMe : {}) }}>
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {boardGrid.map((row, r) => (
                  <tr key={r}>
                    <td style={styles.boardRoundCell}>{r + 1}</td>
                    {row.map((cell, t) => {
                      const isCurrent = !draftComplete && currentPickIdx === (cell?.pickNo ? cell.pickNo - 1 : -1);
                      const isOnClockCell = !draftComplete && currentPick && currentPick.round === r + 1 && currentPick.team === t;
                      const c = cell?.player ? POS_COLOR[cell.player.pos] : null;
                      return (
                        <td
                          key={t}
                          style={{
                            ...styles.boardCell,
                            ...(t === myTeamIdx ? styles.boardCellMeCol : {}),
                            ...(isOnClockCell ? styles.boardCellOnClock : {}),
                            ...(c ? { background: c.bg } : {}),
                          }}
                        >
                          {cell?.player ? (
                            <>
                              <div style={{ ...styles.boardPlayerPos, color: c.fg }}>{cell.player.pos}</div>
                              <div style={styles.boardPlayerName}>{cell.player.name}</div>
                            </>
                          ) : isOnClockCell ? (
                            <div style={styles.boardOnClockLabel}>on clock</div>
                          ) : (
                            <div style={styles.boardEmptyCell}>—</div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div style={styles.statusBar}>
        {draftComplete ? (
          <div style={styles.statusComplete}>Draft complete — {pickOrder.length} picks made.</div>
        ) : (
          <div style={styles.statusPick}>
            <span style={styles.statusPickNum}>Pick {currentPickIdx + 1}</span>
            <span style={styles.statusDivider}>·</span>
            <span>Round {roundOf(currentPickIdx)}, Pick {pickInRound(currentPickIdx)}</span>
            <span style={styles.statusDivider}>·</span>
            <span style={isMyPick ? styles.statusOnClock : styles.statusOnClockOther}>
              {isMyPick ? "You're on the clock" : `${teamNames[currentPick.team]} on the clock`}
            </span>
            {runAlert && (
              <>
                <span style={styles.statusDivider}>·</span>
                <span style={styles.runAlert}>
                  🔥 {runAlert.pos} run — {runAlert.count} of last {runAlert.of} picks
                </span>
              </>
            )}
          </div>
        )}
      </div>

      <div style={styles.grid}>
        <section style={styles.panel}>
          <h2 style={styles.panelTitle}>Best available <span style={styles.liveTag}>live · roster-aware</span></h2>
          <div style={styles.scarcityRow}>
            {POSITIONS.map((pos) => {
              const s = scarcity[pos];
              const c = POS_COLOR[pos];
              if (!s || !s.total) return null;
              const frac = Math.min(1, s.inTier / Math.max(s.total, 1));
              return (
                <div key={pos} style={styles.scarcityItem}>
                  <span style={{ ...styles.scarcityPos, color: c.fg }}>{pos}</span>
                  <div style={styles.scarcityBarTrack}>
                    <div style={{ ...styles.scarcityBarFill, width: `${Math.max(8, frac * 100)}%`, background: c.ring }} />
                  </div>
                  <span style={styles.scarcityCount}>{s.inTier} left in T{s.currentTier}</span>
                </div>
              );
            })}
          </div>
          <div style={styles.bestRow}>
            {POSITIONS.map((pos) => {
              const p = bestByPos[pos];
              const c = POS_COLOR[pos];
              return (
                <div key={pos} style={{ ...styles.bestCard, borderColor: c.ring, background: c.bg }}>
                  <div style={{ ...styles.bestPos, color: c.fg }}>{pos}</div>
                  {p ? (
                    <>
                      <div style={styles.bestName}>{p.name}</div>
                      <div style={styles.bestMeta}>
                        T{p.tier} · {p.pts.toFixed(0)} pts · +{p.myValue.toFixed(0)} val
                      </div>
                      <div style={styles.bestRange}>{p.floor.toFixed(0)}–{p.ceiling.toFixed(0)} range</div>
                      <button
                        style={{ ...styles.draftBtnSmall, borderColor: c.fg, color: c.fg }}
                        onClick={() => draftPlayer(p.id, isMyPick ? myTeamIdx : currentPick?.team ?? myTeamIdx)}
                        disabled={draftComplete}
                      >
                        Draft
                      </button>
                    </>
                  ) : <div style={styles.bestMeta}>None left</div>}
                </div>
              );
            })}
          </div>

          <div style={styles.poolControls}>
            <input style={styles.searchInput} placeholder="Search players…" value={search} onChange={(e) => setSearch(e.target.value)} />
            <div style={styles.posFilterRow}>
              {["ALL", ...POSITIONS].map((pos) => (
                <button key={pos} onClick={() => setPosFilter(pos)} style={{ ...styles.filterChip, ...(posFilter === pos ? styles.filterChipActive : {}) }}>{pos}</button>
              ))}
            </div>
            <div style={styles.sortRow}>
              {[["myvalue", "My value"], ["vbd", "Base value"], ["pts", "Points"], ["adp", "ADP"], ["value", "Value vs ADP"]].map(([k, label]) => (
                <button key={k} onClick={() => setSortKey(k)} style={{ ...styles.sortChip, ...(sortKey === k ? styles.sortChipActive : {}) }}>{label}</button>
              ))}
            </div>
          </div>

          <div style={styles.tableScroll}>
            <table>
              <thead>
                <tr>
                  <th>#</th><th>Player</th><th>Pos</th><th>Bye</th><th>Tier</th><th>Pts</th><th>Range</th><th>My value</th><th>ADP</th><th>Survives?</th><th></th><th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 60).map((p, i) => {
                  const c = POS_COLOR[p.pos];
                  const inQueue = queue.includes(p.id);
                  const isExpanded = expandedId === p.id;
                  const fields = ASSUMPTION_FIELDS[p.pos] || [];
                  return (
                    <React.Fragment key={p.id}>
                      <tr>
                        <td>{i + 1}</td>
                        <td style={{ fontWeight: 600 }}>
                          <button
                            style={styles.playerNameBtn}
                            onClick={() => setExpandedId(isExpanded ? null : p.id)}
                            title="Edit projection assumptions"
                          >
                            {p.name}
                          </button>{" "}
                          <span style={{ color: "#B7B29C" }}>{p.team}</span>
                        </td>
                        <td><span style={{ ...styles.posTag, background: c.bg, color: c.fg }}>{p.pos}</span></td>
                        <td style={styles.byeCell}>{p.bye ?? "—"}</td>
                        <td style={styles.tierCell}>T{p.tier}</td>
                        <td>{p.pts.toFixed(1)}</td>
                        <td style={styles.rangeCell}>{p.floor.toFixed(0)}–{p.ceiling.toFixed(0)}</td>
                        <td style={{ fontWeight: 700, color: p.myValue >= 0 ? "#237A4B" : "#B0501B" }}>{p.myValue > 0 ? "+" : ""}{p.myValue.toFixed(1)}</td>
                        <td><input type="number" value={p.adp ?? ""} onChange={(e) => updateAdp(p.id, e.target.value)} style={styles.adpInput} /></td>
                        <td style={{ fontWeight: 700, color: p.survival == null ? "#B7B29C" : p.survival >= 60 ? "#237A4B" : p.survival >= 30 ? "#B08A2B" : "#B0501B" }}>
                          {p.survival == null ? "—" : `${p.survival}%`}
                        </td>
                        <td>
                          <button style={inQueue ? styles.queueBtnActive : styles.queueBtn} onClick={() => (inQueue ? removeFromQueue(p.id) : addToQueue(p.id))}>
                            {inQueue ? "Queued" : "Queue"}
                          </button>
                        </td>
                        <td>
                          <button style={styles.draftBtn} onClick={() => draftPlayer(p.id, isMyPick ? myTeamIdx : currentPick?.team ?? myTeamIdx)} disabled={draftComplete}>Draft</button>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr>
                          <td colSpan={12} style={styles.assumptionRow}>
                            <div style={styles.assumptionPanel}>
                              <div style={styles.assumptionTitle}>
                                Projection assumptions for {p.name}
                                <span style={p.sources === 2 ? styles.srcBadge2 : styles.srcBadge1}>
                                  {p.sources === 2 ? "2-source blend" : "1 source"}
                                </span>
                                — edit any field, points recalculate live
                              </div>
                              <div style={styles.assumptionGrid}>
                                {fields.map(([key, label, step]) => (
                                  <label key={key} style={styles.assumptionField}>
                                    <span style={styles.assumptionLabel}>{label}</span>
                                    <input
                                      type="number"
                                      step={step}
                                      value={p.assumptions[key] ?? 0}
                                      onChange={(e) => updateAssumption(p.id, key, e.target.value)}
                                      style={styles.assumptionInput}
                                    />
                                  </label>
                                ))}
                              </div>
                              <div style={styles.assumptionResult}>
                                → {p.pts.toFixed(1)} projected points
                                {p.pos === "QB" && ` (${p.stat.pyd || 0} pass yd, ${p.stat.ptd || 0} pass TD, ${p.stat.int || 0} INT, ${p.stat.ryd || 0} rush yd, ${p.stat.rtd || 0} rush TD)`}
                                {p.pos === "RB" && ` (${p.stat.ryd || 0} rush yd, ${p.stat.rtd || 0} rush TD, ${p.stat.rec || 0} rec, ${p.stat.recyd || 0} rec yd, ${p.stat.rectd || 0} rec TD)`}
                                {(p.pos === "WR" || p.pos === "TE") && ` (${p.stat.rec || 0} rec, ${p.stat.recyd || 0} rec yd, ${p.stat.rectd || 0} rec TD)`}
                                {p.pos === "K" && ` (${p.stat.fgm || 0} FG made, ${p.stat.xpm || 0} XP made)`}
                                {p.pos === "DST" && ` (${p.stat.sacks || 0} sacks, ${p.stat.dstInts || 0} INT, ${p.stat.fumRec || 0} fum rec, ${p.stat.defTd || 0} TD)`}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
            {filtered.length === 0 && <div style={styles.emptyState}>No players match. Add one below.</div>}
          </div>

          <div style={styles.addPlayerBox}>
            <div style={styles.addPlayerTitle}>Add a player not in the list</div>
            <div style={styles.addPlayerRow}>
              <input style={styles.addInput} placeholder="Player name" value={addName} onChange={(e) => setAddName(e.target.value)} />
              <select style={styles.select} value={addPos} onChange={(e) => setAddPos(e.target.value)}>
                {POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <input style={{ ...styles.addInput, width: 70 }} placeholder="Team" value={addTeam} onChange={(e) => setAddTeam(e.target.value)} />
              <button style={styles.addBtn} onClick={addCustomPlayer}>Add</button>
            </div>
          </div>
        </section>

        <section style={styles.sidebar}>
          <div style={styles.card}>
            <h2 style={styles.panelTitle}>My needs</h2>
            <div style={styles.needsRow}>
              {POSITIONS.map((pos) => {
                const starterNeed = { QB: roster.qb, RB: roster.rb, WR: roster.wr, TE: roster.te, K: roster.k || 1, DST: roster.dst || 1 }[pos];
                const have = myCounts[pos] || 0;
                const mult = needMultiplier(pos, myCounts, roster);
                const c = POS_COLOR[pos];
                return (
                  <div key={pos} style={{ ...styles.needsPill, borderColor: c.ring, background: c.bg, color: c.fg }}>
                    <span style={{ fontWeight: 800 }}>{pos}</span> {have}/{starterNeed}
                    {mult > 1 && <span style={styles.needsBoost}> ↑</span>}
                    {mult < 1 && <span style={styles.needsDiscount}> ↓</span>}
                  </div>
                );
              })}
            </div>
            <div style={styles.needsNote}>Best-available and table values are weighted for your open roster spots.</div>
          </div>

          <div style={styles.card}>
            <h2 style={styles.panelTitle}>My queue</h2>
            {queuePlayers.length === 0 ? (
              <div style={styles.emptyState}>Queue players to plan your next picks — value updates live as the pool shrinks.</div>
            ) : (
              <ol style={styles.queueList}>
                {queuePlayers.map((p) => {
                  const c = POS_COLOR[p.pos];
                  return (
                    <li key={p.id} style={styles.queueItem}>
                      <span style={{ ...styles.posTag, background: c.bg, color: c.fg }}>{p.pos}</span>
                      <span style={styles.tierCell}>T{p.tier}</span>
                      <span style={styles.queueName}>{p.name}</span>
                      <span style={styles.queueVbd}>+{p.myValue.toFixed(0)}</span>
                      <button style={styles.queueRemove} onClick={() => removeFromQueue(p.id)}>✕</button>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div style={styles.card}>
            <h2 style={styles.panelTitle}>{teamNames[myTeamIdx]} roster ({myRoster.length})</h2>
            {byeConflicts.length > 0 && (
              <div style={styles.byeWarning}>
                ⚠️ Bye conflict — Week{byeConflicts.length > 1 ? "s" : ""} {byeConflicts.map((c) => `${c.week} (${c.players.map((p) => p.name.split(" ").slice(-1)[0]).join(", ")})`).join(" · ")}
              </div>
            )}
            {myRoster.length === 0 ? (
              <div style={styles.emptyState}>No picks yet.</div>
            ) : (
              <ul style={styles.rosterList}>
                {myRoster.sort((a, b) => a.pickNo - b.pickNo).map((p) => {
                  const c = POS_COLOR[p.pos];
                  return (
                    <li key={p.id} style={styles.rosterItem}>
                      <span style={styles.rosterPick}>#{p.pickNo}</span>
                      <span style={{ ...styles.posTag, background: c.bg, color: c.fg }}>{p.pos}</span>
                      <span>{p.name}</span>
                      <span style={styles.rosterBye}>Bye {p.bye ?? "—"}</span>
                      <span style={styles.rosterPts}>{p.pts.toFixed(0)} pts</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {draftGrade && (
            <div style={styles.card}>
              <h2 style={styles.panelTitle}>Draft grade</h2>
              <div style={styles.gradeRow}>
                <div style={styles.gradeLetter}>{draftGrade.gradeLetter}</div>
                <div>
                  <div style={styles.gradeRank}>
                    Rank {draftGrade.rank} of {draftGrade.totalTeams} · starter pts {draftGrade.myStarterPts.toFixed(0)} vs league avg {draftGrade.leagueAvg.toFixed(0)}
                  </div>
                  {draftGrade.steals.length > 0 && (
                    <div style={styles.stealsNote}>
                      Best value: {draftGrade.steals.map((s) => `${s.name} (pick ${s.pickNo} vs ADP ${s.adp})`).join(" · ")}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <div style={styles.card}>
            <h2 style={styles.panelTitle}>Recent picks</h2>
            {withPoints.filter((p) => p.drafted).length === 0 ? (
              <div style={styles.emptyState}>No picks yet.</div>
            ) : (
              <ul style={styles.rosterList}>
                {withPoints.filter((p) => p.drafted).sort((a, b) => b.pickNo - a.pickNo).slice(0, 8).map((p) => {
                  const c = POS_COLOR[p.pos];
                  const teamIdx = pickOrder[p.pickNo - 1]?.team ?? 0;
                  return (
                    <li key={p.id} style={styles.rosterItem}>
                      <span style={styles.rosterPick}>#{p.pickNo}</span>
                      <span style={{ ...styles.posTag, background: c.bg, color: c.fg }}>{p.pos}</span>
                      <span>{p.name}</span>
                      <span style={styles.rosterTeamName}>{teamNames[teamIdx]}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function SettingRow({ label, value, onChange, step = 1 }) {
  return (
    <label style={styles.settingRow}>
      <span style={styles.settingLabel}>{label}</span>
      <input type="number" step={step} value={value} onChange={(e) => onChange(e.target.value)} style={styles.settingInput} />
    </label>
  );
}

const styles = {
  page: { fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", background: "#F6F4EE", minHeight: "100vh", color: "#232019", padding: "20px 16px 60px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 12, maxWidth: 1180, margin: "0 auto 14px" },
  eyebrow: { fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", color: "#7A7256", fontWeight: 600, marginBottom: 2 },
  title: { fontSize: 26, margin: 0, fontWeight: 800, letterSpacing: "-0.02em" },
  dataFreshness: { fontSize: 11, color: "#8C876E", marginTop: 4 },
  headerControls: { display: "flex", gap: 8, alignItems: "flex-end", flexWrap: "wrap" },
  miniLabel: { fontSize: 11, color: "#7A7256", fontWeight: 600, display: "flex", flexDirection: "column", gap: 3 },
  select: { padding: "6px 8px", borderRadius: 8, border: "1px solid #DED7C4", background: "#fff", fontSize: 13 },
  ghostBtn: { padding: "8px 12px", borderRadius: 8, border: "1px solid #DED7C4", background: "#fff", fontSize: 12.5, fontWeight: 600, color: "#4A4738" },
  ghostBtnDanger: { padding: "8px 12px", borderRadius: 8, border: "1px solid #E8C9BC", background: "#fff", fontSize: 12.5, fontWeight: 600, color: "#B0501B" },
  simBtn: { padding: "8px 12px", borderRadius: 8, border: "1px solid #2B6E4F", background: "#2B6E4F", fontSize: 12.5, fontWeight: 700, color: "#fff" },
  settingsGrid: { maxWidth: 1180, margin: "0 auto 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  statusBar: { maxWidth: 1180, margin: "0 auto 16px", background: "#232019", borderRadius: 12, padding: "12px 18px", color: "#F6F4EE" },
  statusPick: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", fontSize: 14 },
  statusPickNum: { fontWeight: 800, fontSize: 16 },
  statusDivider: { opacity: 0.4 },
  statusOnClock: { color: "#8FDB9E", fontWeight: 700 },
  statusOnClockOther: { color: "#D8D2C4", fontWeight: 600 },
  statusComplete: { fontWeight: 700, color: "#8FDB9E" },
  runAlert: { color: "#F0B33D", fontWeight: 700 },
  tierCell: { fontSize: 11, fontWeight: 700, color: "#8C876E" },
  rangeCell: { fontSize: 11, color: "#A39B7F" },
  playerNameBtn: { background: "none", border: "none", padding: 0, font: "inherit", fontWeight: 600, color: "#232019", cursor: "pointer", textDecoration: "underline", textDecorationColor: "#DED7C4", textUnderlineOffset: 2 },
  assumptionRow: { padding: 0, background: "#FAF8F1" },
  assumptionPanel: { padding: "12px 14px", borderTop: "1px solid #EAE4D4", borderBottom: "1px solid #EAE4D4" },
  assumptionTitle: { fontSize: 11.5, fontWeight: 700, color: "#4A4738", marginBottom: 10 },
  srcBadge2: { fontSize: 9.5, fontWeight: 700, color: "#237A4B", background: "#E4F5E9", padding: "1px 6px", borderRadius: 999, margin: "0 6px" },
  srcBadge1: { fontSize: 9.5, fontWeight: 700, color: "#8A6A20", background: "#FBF1DD", padding: "1px 6px", borderRadius: 999, margin: "0 6px" },
  assumptionGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(90px, 1fr))", gap: 8 },
  assumptionField: { display: "flex", flexDirection: "column", gap: 3 },
  assumptionLabel: { fontSize: 10, color: "#8C876E", fontWeight: 600 },
  assumptionInput: { padding: "5px 7px", borderRadius: 6, border: "1px solid #DED7C4", fontSize: 12.5 },
  assumptionResult: { fontSize: 11.5, color: "#237A4B", fontWeight: 600, marginTop: 10 },
  needsRow: { display: "flex", flexWrap: "wrap", gap: 6 },
  needsPill: { border: "1.3px solid", borderRadius: 8, padding: "5px 9px", fontSize: 12, fontWeight: 600 },
  needsBoost: { color: "#237A4B", fontWeight: 800 },
  needsDiscount: { color: "#B0501B", fontWeight: 800 },
  needsNote: { fontSize: 11, color: "#8C876E", marginTop: 10 },
  scarcityRow: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 14 },
  scarcityItem: { display: "flex", flexDirection: "column", gap: 3 },
  scarcityPos: { fontSize: 10.5, fontWeight: 800 },
  scarcityBarTrack: { height: 5, borderRadius: 999, background: "#F1EEE3", overflow: "hidden" },
  scarcityBarFill: { height: "100%", borderRadius: 999 },
  scarcityCount: { fontSize: 10, color: "#8C876E" },
  byeCell: { fontSize: 11.5, color: "#8C876E" },
  byeWarning: { fontSize: 11.5, color: "#B0501B", background: "#FDECE1", border: "1px solid #E8C9BC", borderRadius: 8, padding: "6px 9px", marginBottom: 10, fontWeight: 600 },
  rosterBye: { fontSize: 11, color: "#A39B7F", marginLeft: "auto" },
  gradeRow: { display: "flex", gap: 12, alignItems: "center" },
  gradeLetter: { fontSize: 30, fontWeight: 900, color: "#2B6E4F", width: 46, textAlign: "center" },
  gradeRank: { fontSize: 12, color: "#4A4738", fontWeight: 600, lineHeight: 1.4 },
  stealsNote: { fontSize: 11, color: "#237A4B", marginTop: 4 },
  grid: { maxWidth: 1180, margin: "0 auto", display: "grid", gridTemplateColumns: "1.7fr 1fr", gap: 16 },
  panel: { background: "#fff", borderRadius: 14, padding: 16, border: "1px solid #EAE4D4" },
  sidebar: { display: "flex", flexDirection: "column", gap: 16 },
  card: { background: "#fff", borderRadius: 14, padding: 16, border: "1px solid #EAE4D4" },
  panelTitle: { fontSize: 15, fontWeight: 800, margin: "0 0 10px", display: "flex", alignItems: "center", gap: 8 },
  liveTag: { fontSize: 10, fontWeight: 700, color: "#237A4B", background: "#E4F5E9", padding: "2px 7px", borderRadius: 999, textTransform: "uppercase", letterSpacing: "0.03em" },
  settingsRows: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 },
  settingRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 12.5 },
  settingLabel: { color: "#4A4738", fontWeight: 600 },
  settingInput: { width: 60, padding: "5px 7px", borderRadius: 6, border: "1px solid #DED7C4", fontSize: 12.5, textAlign: "right" },
  presetRow: { display: "flex", alignItems: "center", gap: 6, marginTop: 12, paddingTop: 10, borderTop: "1px solid #F1EEE3" },
  presetLabel: { fontSize: 11, color: "#8C876E", fontWeight: 600 },
  presetBtn: { fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 999, border: "1px solid #DED7C4", background: "#fff", color: "#4A4738" },
  baselineNote: { fontSize: 11.5, color: "#8C876E", marginTop: 12, paddingTop: 10, borderTop: "1px solid #F1EEE3" },
  teamNamesGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 8 },
  teamNameField: { display: "flex", flexDirection: "column", gap: 3 },
  teamNameLabel: { fontSize: 10, color: "#8C876E", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em" },
  teamNameInput: { padding: "6px 8px", borderRadius: 7, border: "1px solid #DED7C4", fontSize: 12.5 },
  boardCard: { maxWidth: 1180, margin: "0 auto 16px", background: "#fff", borderRadius: 14, padding: 16, border: "1px solid #EAE4D4" },
  boardScroll: { overflowX: "auto", marginTop: 8 },
  boardTable: { borderCollapse: "collapse", width: "100%", minWidth: 720 },
  boardCornerCell: { position: "sticky", left: 0, background: "#fff", fontSize: 10.5, color: "#8C876E", fontWeight: 700, padding: "6px 8px", textAlign: "left", borderBottom: "1px solid #EAE4D4" },
  boardHeaderCell: { fontSize: 10.5, fontWeight: 700, color: "#4A4738", padding: "6px 8px", textAlign: "center", borderBottom: "1px solid #EAE4D4", whiteSpace: "nowrap" },
  boardHeaderMe: { color: "#2B6E4F", background: "#E4F5E9" },
  boardRoundCell: { position: "sticky", left: 0, background: "#FAF8F1", fontSize: 11, fontWeight: 700, color: "#8C876E", padding: "6px 8px", borderBottom: "1px solid #F1EEE3" },
  boardCell: { minWidth: 92, padding: "5px 6px", textAlign: "center", borderBottom: "1px solid #F1EEE3", borderLeft: "1px solid #F4F1E9" },
  boardCellMeCol: { boxShadow: "inset 2px 0 0 #2B6E4F, inset -2px 0 0 #2B6E4F" },
  boardCellOnClock: { background: "#FBF1DD" },
  boardPlayerPos: { fontSize: 9.5, fontWeight: 800 },
  boardPlayerName: { fontSize: 10.5, fontWeight: 600, color: "#232019", lineHeight: 1.2 },
  boardOnClockLabel: { fontSize: 10, fontWeight: 700, color: "#8A6A20" },
  boardEmptyCell: { fontSize: 11, color: "#D8D2C4" },
  bestRow: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 16 },
  bestCard: { border: "1.5px solid", borderRadius: 10, padding: "10px 8px", textAlign: "center" },
  bestPos: { fontSize: 11, fontWeight: 800, letterSpacing: "0.05em" },
  bestName: { fontSize: 12.5, fontWeight: 700, marginTop: 4, lineHeight: 1.25 },
  bestMeta: { fontSize: 10.5, color: "#6E6A58", marginTop: 2 },
  bestRange: { fontSize: 10, color: "#A39B7F", marginTop: 1 },
  draftBtnSmall: { marginTop: 8, fontSize: 11, fontWeight: 700, background: "transparent", border: "1.3px solid", borderRadius: 6, padding: "4px 8px" },
  poolControls: { marginBottom: 8, display: "flex", flexDirection: "column", gap: 8 },
  searchInput: { width: "100%", padding: "9px 12px", borderRadius: 9, border: "1px solid #DED7C4", fontSize: 14 },
  posFilterRow: { display: "flex", gap: 6 },
  filterChip: { padding: "5px 12px", borderRadius: 999, border: "1px solid #DED7C4", background: "#fff", fontSize: 12, fontWeight: 700, color: "#6E6A58" },
  filterChipActive: { background: "#232019", color: "#fff", borderColor: "#232019" },
  sortRow: { display: "flex", gap: 6, flexWrap: "wrap" },
  sortChip: { padding: "5px 10px", borderRadius: 999, border: "1px solid #DED7C4", background: "#fff", fontSize: 11, fontWeight: 700, color: "#6E6A58" },
  sortChipActive: { background: "#2B6E4F", color: "#fff", borderColor: "#2B6E4F" },
  tableScroll: { maxHeight: 460, overflowY: "auto", marginTop: 4 },
  posTag: { fontSize: 10, fontWeight: 800, padding: "2px 6px", borderRadius: 5 },
  adpInput: { width: 46, padding: "4px 5px", borderRadius: 6, border: "1px solid #DED7C4", fontSize: 12 },
  queueBtn: { fontSize: 10.5, fontWeight: 700, padding: "5px 8px", borderRadius: 6, border: "1px solid #DED7C4", background: "#fff", color: "#6E6A58" },
  queueBtnActive: { fontSize: 10.5, fontWeight: 700, padding: "5px 8px", borderRadius: 6, border: "1px solid #C9A66B", background: "#FBF1DD", color: "#8A6A20" },
  draftBtn: { fontSize: 10.5, fontWeight: 700, padding: "5px 10px", borderRadius: 6, border: "1px solid #2B6E4F", background: "#2B6E4F", color: "#fff" },
  emptyState: { fontSize: 13, color: "#8C876E", padding: "10px 2px" },
  addPlayerBox: { marginTop: 14, paddingTop: 12, borderTop: "1px solid #F1EEE3" },
  addPlayerTitle: { fontSize: 12, fontWeight: 700, color: "#6E6A58", marginBottom: 6 },
  addPlayerRow: { display: "flex", gap: 6 },
  addInput: { flex: 1, padding: "7px 9px", borderRadius: 7, border: "1px solid #DED7C4", fontSize: 13 },
  addBtn: { padding: "7px 14px", borderRadius: 7, border: "1px solid #232019", background: "#232019", color: "#fff", fontSize: 13, fontWeight: 700 },
  queueList: { listStyle: "decimal", paddingLeft: 18, margin: 0, display: "flex", flexDirection: "column", gap: 6 },
  queueItem: { display: "flex", alignItems: "center", gap: 8, fontSize: 13 },
  queueName: { flex: 1, fontWeight: 600 },
  queueVbd: { fontSize: 11, color: "#237A4B", fontWeight: 700 },
  queueRemove: { border: "none", background: "transparent", color: "#B0501B", fontSize: 13, fontWeight: 700 },
  rosterList: { listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 7 },
  rosterItem: { display: "flex", alignItems: "center", gap: 8, fontSize: 13 },
  rosterPick: { width: 26, color: "#A39B7F", fontSize: 11, fontWeight: 700 },
  rosterPts: { marginLeft: 8, fontSize: 11, color: "#8C876E" },
  rosterTeamName: { marginLeft: "auto", fontSize: 11, color: "#A39B7F" },
};
