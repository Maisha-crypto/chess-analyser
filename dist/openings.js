export const lessons = [
  {
    name: 'Caro-Kann Defence', side: 'b', line: 'Advance Variation',
    plan: 'Challenge White’s centre with pawns and develop the light-squared bishop before closing its diagonal.',
    steps: [
      ['e4', 'White claims space and opens the f1 bishop’s diagonal. The pawn on e4 also controls d5.'],
      ['c6', 'The c-pawn supports a future pawn on d5. If White captures there, Black can recapture with a pawn.'],
      ['d4', 'White places two pawns side by side in the centre while Black prepares to challenge them.'],
      ['d5', 'With c6 supporting it, the d-pawn attacks e4 and asks White to resolve the tension.'],
      ['e5', 'White gains space and takes f6 away from Black’s king knight, but leaves d4 as the base of the pawn chain.'],
      ['Bf5', 'Black gets the bishop outside the pawn chain while the diagonal from c8 is still open.'],
      ['Nf3', 'The knight develops, supports d4 and brings White closer to castling.'],
      ['e6', 'The e-pawn reinforces d5 and frees the f8 bishop. Black can later challenge d4 with …c5.']
    ]
  },
  {
    name: 'Italian Game', side: 'w', line: 'Giuoco Piano',
    plan: 'Develop quickly, aim the bishop at f7 and prepare to challenge Black’s e5 pawn with d4.',
    steps: [
      ['e4', 'White controls d5 and frees the bishop on f1 to develop toward c4.'],
      ['e5', 'Black matches White’s central space and controls d4, the square White wants for a pawn break.'],
      ['Nf3', 'The knight develops with a threat against e5, making Black spend a move dealing with it.'],
      ['Nc6', 'Black develops the queen knight and defends e5 at the same time.'],
      ['Bc4', 'The bishop points at f7, a pawn defended only by the king, and clears f1 for castling.'],
      ['Bc5', 'Black develops with pressure on f2 and adds control over d4.'],
      ['c3', 'White prepares d4. If Black exchanges the e5 pawn on d4, the c3 pawn can recapture toward the centre.'],
      ['Nf6', 'Black develops with an attack on e4, creating a threat while White prepares the central break.']
    ]
  },
  {
    name: 'Queen’s Gambit', side: 'w', line: 'Queen’s Gambit Declined',
    plan: 'Use the c-pawn to challenge d5 and increase pressure on Black’s central defenders.',
    steps: [
      ['d4', 'White occupies the centre, controls e5 and opens a diagonal for the c1 bishop.'],
      ['d5', 'Black claims an equal share of central space and prevents a freely supported e4 advance.'],
      ['c4', 'White offers a wing pawn to draw Black’s d-pawn away from the centre.'],
      ['e6', 'Black keeps the pawn on d5 and supports it with the e-pawn, temporarily restricting the c8 bishop.'],
      ['Nc3', 'The knight increases pressure on d5 and helps prepare a later e4 advance.'],
      ['Nf6', 'Black develops a knight to defend d5 and control e4.'],
      ['Bg5', 'The bishop pins the f6 knight to the queen on d8, making it harder for the knight to help defend d5.'],
      ['Be7', 'Black breaks the pin by interposing a bishop and clears the last square needed for kingside castling.']
    ]
  },
  {
    name: 'Sicilian Defence', side: 'b', line: 'Open Sicilian',
    plan: 'Trade the c-pawn for White’s d-pawn to create a half-open c-file for Black’s heavy pieces.',
    steps: [
      ['e4', 'White takes space in the centre and makes room for the f1 bishop.'],
      ['c5', 'Black controls d4 from the flank, preparing to trade a c-pawn for a central pawn.'],
      ['Nf3', 'White develops the knight where it can recapture on d4 after a pawn exchange.'],
      ['d6', 'Black supports the c5 pawn and opens the diagonal for the c8 bishop.'],
      ['d4', 'White challenges c5 immediately and opens lines for rapid development.'],
      ['cxd4', 'Black exchanges the c-pawn for a central pawn and opens the c-file for future rook play.'],
      ['Nxd4', 'White recovers the pawn and centralises the knight, which now controls b5, c6, e6 and f5.'],
      ['Nf6', 'The knight develops with an attack on e4, encouraging White to use another piece to defend the pawn.']
    ]
  },
  {
    name: 'London System', side: 'w', line: 'Building an attack on e5',
    plan: 'Bring the c1 bishop out before playing e3. Support d4 with c3, then use e5 as a post for a knight near the enemy king.',
    steps: [
      ['d4', 'White claims space and clears the c1 bishop’s diagonal to f4.'],
      ['d5', 'Black occupies the centre and controls e4, limiting White’s next pawn advance.'],
      ['Bf4', 'The bishop gets outside the future pawn chain. From f4 it watches e5.'],
      ['Nf6', 'Black develops a knight that controls e4 and helps defend d5.'],
      ['e3', 'The pawn secures d4 and opens a diagonal for the f1 bishop. The other bishop is already active on f4.'],
      ['e6', 'Black reinforces d5 and opens the f8 bishop’s route to d6, where it can challenge the London bishop.'],
      ['Nf3', 'The knight supports d4 and can jump to e5, where the f4 bishop already offers support.'],
      ['c5', 'Black attacks d4 before White can finish developing comfortably.'],
      ['c3', 'If Black exchanges on d4, this pawn can recapture and keep a white pawn in the centre.'],
      ['Nc6', 'Black brings a second attacker to d4 and takes control of e5 with the knight.'],
      ['Nbd2', 'The queen knight develops behind the c3 pawn and supports a future e4 break.'],
      ['Bd6', 'Black challenges the bishop on f4 and prepares to castle.'],
      ['Bg3', 'White keeps the bishop aimed at e5. If Black now trades on g3, the h-pawn can recapture and open the h-file for the rook.'],
      ['O-O', 'Black gets the king out of the centre while the c5 pawn continues to pressure d4.']
    ]
  },
  {
    name: 'Evans Gambit', side: 'w', line: 'Gain time against the bishop',
    plan: 'Offer the b-pawn to draw the bishop onto b4. Then attack it with c3, gaining time to play d4 and open the centre.',
    steps: [
      ['e4', 'White occupies the centre and clears the f1 bishop’s route to c4.'],
      ['e5', 'Black controls d4, the square White will try to occupy with a pawn.'],
      ['Nf3', 'The knight develops with an immediate attack on e5.'],
      ['Nc6', 'Black defends e5 while developing a piece.'],
      ['Bc4', 'The bishop points at f7 and clears the way for kingside castling.'],
      ['Bc5', 'Black develops toward f2. On c5 this bishop also gives White a target for a pawn advance.'],
      ['b4', 'White offers a pawn with an attack on the bishop. Accepting lets White attack that bishop again while building the centre.'],
      ['Bxb4', 'Black takes the offered pawn, leaving the bishop exposed to c3.'],
      ['c3', 'The pawn attacks the bishop and supports d4. Black must spend time dealing with the attack.'],
      ['Ba5', 'The bishop retreats along the diagonal toward e1 and keeps pressure on c3.'],
      ['d4', 'White uses the time gained to challenge e5 and open the c1 bishop’s diagonal.'],
      ['exd4', 'Black removes White’s central pawn and leaves the c3 pawn with a choice about recapturing.'],
      ['O-O', 'White castles before recovering material. The king leaves the a5–e1 diagonal and the rook comes to f1.'],
      ['d6', 'Black frees the c8 bishop and controls e5, making it harder for White’s e-pawn to advance.']
    ]
  },
  {
    name: 'King’s Gambit', side: 'w', line: 'Meet a central counterattack',
    plan: 'Offer the f-pawn to pull Black’s e-pawn away from the centre. Develop quickly because moving the f-pawn also exposes the white king.',
    steps: [
      ['e4', 'White controls d5 and opens lines for the bishop and queen.'],
      ['e5', 'Black claims central space. Its e-pawn becomes the target of White’s gambit.'],
      ['f4', 'White attacks e5 and offers the f-pawn. The cost is an exposed diagonal from h4 to the king on e1.'],
      ['exf4', 'Black accepts and gains a pawn, giving up the e5 pawn’s control of d4.'],
      ['Nf3', 'The knight develops and covers h4, so a queen check there would allow the knight to capture it.'],
      ['d5', 'Black attacks e4 immediately, using the centre to counter White’s ambitions on the kingside.'],
      ['exd5', 'White removes the challenging pawn. The e-file is now open with White’s king still on e1.'],
      ['Nf6', 'Black develops with an attack on d5 and clears g8 for castling.'],
      ['Bb5+', 'White develops with check and clears f1, making kingside castling possible.'],
      ['c6', 'Black blocks the check and attacks the bishop with the same pawn.'],
      ['dxc6', 'White removes the pawn attacking the bishop, inviting Black to recapture.'],
      ['Nxc6', 'Black recovers the pawn and develops the b8 knight. White must weigh exchanging on c6 against getting the king to safety.']
    ]
  },
  {
    name: 'Albin Countergambit', side: 'b', line: 'A pawn wedge against the Queen’s Gambit',
    plan: 'Offer the e-pawn to push the d-pawn deep into White’s position. Use the space it buys to develop before White can undermine it.',
    steps: [
      ['d4', 'White takes central space and opens a diagonal for the c1 bishop.'],
      ['d5', 'Black contests e4 and establishes a pawn in the centre.'],
      ['c4', 'White attacks d5, hoping to draw Black’s central pawn toward the wing.'],
      ['e5', 'Black counterattacks d4 with a pawn offer. If White captures on e5, d4 will be free for Black’s advance.'],
      ['dxe5', 'White accepts the extra pawn and vacates d4.'],
      ['d4', 'The advanced pawn controls c3 and e3, taking c3 away as a comfortable developing square for the b1 knight.'],
      ['Nf3', 'White develops while attacking d4 and protecting the extra pawn on e5.'],
      ['Nc6', 'The knight defends d4 and attacks e5, helping Black sustain the wedge.'],
      ['g3', 'White prepares Bg2, aiming the bishop down the long diagonal toward b7.'],
      ['Be6', 'Black develops the c8 bishop with an attack on c4 and clears c8 for queenside castling.'],
      ['Nbd2', 'The knight reaches d2 without stepping onto c3, and it protects the c4 pawn.'],
      ['Qd7', 'Black connects the queen with the bishop on e6 and clears d8 for queenside castling.'],
      ['Bg2', 'White completes the bishop’s development and prepares to castle kingside.'],
      ['O-O-O', 'Black shelters the king and places the rook on the d-file behind the advanced pawn, with the queen still between them.']
    ]
  }
];
