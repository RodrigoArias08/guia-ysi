// Catálogo de drops por raid y boss. [nombre, slot, tipo]. tok = token de tier.
export const LOOT = {
  hyjal: [
    ['Bandalar', [
      ['Dreampiercer', 'Two-Hand', 'Polearm'], ["Bandalar's Grasp", 'One-Hand', 'Fist Weapon'],
      ["Eskhandar's Left Claw", 'Off Hand', 'Fist Weapon'], ['Moonwake Bands', 'Wrist', 'Cloth'],
      ['Moonwoven Leggings', 'Legs', 'Cloth'], ['Mantle of the Greatstag', 'Shoulder', 'Leather'],
      ['Vest of the Lightless Sky', 'Chest', 'Leather'], ["Wildkeeper's Cord", 'Waist', 'Leather'],
      ['Grovewalker Treads', 'Feet', 'Leather'], ["Dreamcaller's Visage", 'Head', 'Mail'],
      ['Stormroot Bindings', 'Wrist', 'Mail'], ['Longwatch Handguards', 'Hands', 'Mail'],
      ['Starbreaker Gauntlets', 'Hands', 'Mail'], ['Ironoak Breastplate', 'Chest', 'Plate'],
      ['Belt of Fallen Kingdoms', 'Waist', 'Plate'], ['Rootbreaker Boots', 'Feet', 'Plate'],
      ['Drape of the Black Thorn', 'Back', 'Cloth'], ['Votive Ring', 'Finger', ''],
      ['Seed of Eternity', 'Trinket', '']]],
    ['Ancient of Decay', [
      ["Wyr'raendor, the Rotcleaver", 'Two-Hand', 'Axe'], ['Bulwark of Lost Seasons', 'Off Hand', 'Shield'],
      ['Shawl of the Seventh Vision', 'Head', 'Cloth'], ['Hood of Twisted Renewal', 'Head', 'Cloth'],
      ['Robe of Withered Boughs', 'Chest', 'Cloth'], ['Mask of Festering Madness', 'Head', 'Leather'],
      ['Sporebloom Bracers', 'Wrist', 'Leather'], ['Gloves of Unbound Thought', 'Hands', 'Leather'],
      ['Cord of Ancient Burden', 'Waist', 'Leather'], ['Leggings of Forgotten Duty', 'Legs', 'Leather'],
      ['Blightbark Hauberk', 'Chest', 'Mail'], ['Kaldorei Resistance Leggings', 'Legs', 'Mail'],
      ['Thornrot Treads', 'Feet', 'Mail'], ['Dynastic Breastplate', 'Chest', 'Plate'],
      ['Grips of Fading Life', 'Hands', 'Plate'], ['Rootbound Girdle', 'Waist', 'Plate'],
      ['Fallen Grove Sabatons', 'Feet', 'Plate'], ["Decayer's Drape", 'Back', 'Cloth'],
      ['Seed of Unreason', 'Neck', '']]]
  ],
  barrow: [
    ['Chillhowl', [
      ['Deepscar Knucklebreaker', 'One-Hand', 'Mace'], ['Crystalstring Hornbow', 'Ranged', 'Bow'],
      ['Crown of the Hollow Queen', 'Head', 'Cloth'], ['Auroral Epaulets', 'Shoulder', 'Leather'],
      ['Winterhide Cinch', 'Waist', 'Leather'], ['Legguards of Bitter Cold', 'Legs', 'Mail'],
      ['Snowrunners', 'Feet', 'Mail'], ['Deepwell Armguards', 'Wrist', 'Plate'],
      ["Chillhowl's Dominion", 'Hands', 'Plate'], ["Eskhandar's Pelt", 'Back', ''],
      ['Corrupted Chillhowl Shard', 'Fragmento', 'Brooch of the Wardens']]],
    ['Amethrax', [
      ['Strataspike', 'Two-Hand', 'Polearm'], ['Crystalline Rampart', 'Off Hand', 'Shield'],
      ['Garb of Endless Gleam', 'Chest', 'Cloth'], ['Cabochon-Stitched Leggings', 'Legs', 'Leather'],
      ['Crystalheart Skullcap', 'Head', 'Mail'], ['Vambraces of Echoing Stone', 'Wrist', 'Mail'],
      ["Gemcutter's Grips", 'Hands', 'Mail'], ['Pulsewalker Boots', 'Feet', 'Mail'],
      ['Talusguard Legplates', 'Legs', 'Plate'], ['Ring of Violet Diamonds', 'Finger', ''],
      ['Corrupted Amethrax Shard', 'Fragmento', 'Brooch of the Wardens']]],
    ['Khalith the Dreadspinner', [
      ['Gallowsbough', 'Two-Hand', 'Staff'], ['Webwoven Sash', 'Waist', 'Cloth'],
      ['Dreadspun Legwraps', 'Legs', 'Cloth'], ['Mask of the Dreadmother', 'Head', 'Leather'],
      ['Twin Fang Mantle', 'Shoulder', 'Leather'], ['Scarletfang Vest', 'Chest', 'Leather'],
      ['Gravesilk Mantle', 'Shoulder', 'Mail'], ['Venomclasp Gauntlets', 'Hands', 'Plate'],
      ["Broodweaver's Sabatons", 'Feet', 'Plate'], ['The Hanging Thread', 'Trinket', ''],
      ['Corrupted Dreadspinner Shard', 'Fragmento', 'Brooch of the Wardens']]],
    ['Well of Sorrow', [
      ['Hexcalibur', 'Two-Hand', 'Sword'], ["Sorrow's Reflection", 'Ranged', 'Wand'],
      ['Manaflow Bracers', 'Wrist', 'Cloth'], ['Leggings of Overwhelming Power', 'Legs', 'Cloth'],
      ['Moonmist Mask', 'Head', 'Leather'], ['Stillwater Striders', 'Feet', 'Leather'],
      ['Breastplate of the Drowned Moon', 'Chest', 'Mail'], ['Undertow Legplates', 'Legs', 'Plate'],
      ['Riptide Pendant', 'Neck', ''], ['Purified Loop', 'Finger', ''],
      ['Corrupted Sorrowful Shard', 'Fragmento', 'Brooch of the Wardens']]],
    ['Elder Tangleclaw', [
      ['Blackmaw Chopper', 'Two-Hand', 'Axe'], ['The Tangleclaw', 'Main Hand', 'Fist Weapon'],
      ['Totem of Elders', 'Relic', 'Totem'], ['Hands of the Ancestors', 'Hands', 'Leather'],
      ['Greatbear Legguards', 'Legs', 'Leather'], ['Skyhowl Spaulder', 'Shoulder', 'Mail'],
      ['Warbelt of the Wildlord', 'Waist', 'Mail'], ['Crown of the Blackmaw', 'Head', 'Plate'],
      ['Earthshaker Sabatons', 'Feet', 'Plate'], ['Omenfur Pelt', 'Back', ''],
      ['Corrupted Tangleclaw Shard', 'Fragmento', 'Brooch of the Wardens']]],
    ["Del'lynar Songwood", [
      ['Parallax', 'Two-Hand', 'Staff'], ['Riftbite', 'One-Hand', 'Axe'],
      ['Circlet of Preserved Moments', 'Head', 'Cloth'], ['Gloves of Distant Self', 'Hands', 'Cloth'],
      ['Songwood Grasps', 'Hands', 'Leather'], ['Bracers of Elsewhere', 'Wrist', 'Mail'],
      ['Flickerstep Treads', 'Feet', 'Mail'], ['The Uncertain Circle', 'Finger', ''],
      ['Paradox Band', 'Finger', ''], ['Inverted Stopwatch', 'Trinket', '']]],
    ['Ravus and Darlissa', [
      ['Edge of Obsession', 'One-Hand', 'Dagger'], ['Idol of Primal Attraction', 'Relic', 'Idol'],
      ["Darlissa's Embrace", 'Chest', 'Cloth'], ['Sayaadstep Sandals', 'Feet', 'Cloth'],
      ["Lover's Guile", 'Waist', 'Leather'], ['Footpads of Secret Trysts', 'Feet', 'Leather'],
      ['Kilt of Eternal Devotion', 'Legs', 'Mail'], ['Mantle of Desire', 'Shoulder', 'Plate'],
      ['Waistguard of Hidden Splendor', 'Waist', 'Plate'], ['Locket of Forbidden Love', 'Neck', ''],
      ['Corrupted Gloves of the Harbinger', 'Hands', 'Token: Warrior, Shaman, Warlock', 1],
      ['Corrupted Gloves of the Sentinel', 'Hands', 'Token: Paladin, Rogue, Priest', 1],
      ['Corrupted Gloves of the Warden', 'Hands', 'Token: Hunter, Mage, Druid', 1]]],
    ['Sonya Darkhallow', [
      ["Sonya's Darkened Glaive", 'One-Hand', 'Sword'], ['Buriza-Do Kyanon', 'Ranged', 'Crossbow'],
      ['Footpads of Final Judgment', 'Feet', 'Cloth'], ['Talons of the Iron Raven', 'Hands', 'Leather'],
      ['Nightwarden Bindings', 'Wrist', 'Leather'], ['Bracers of Unending Watch', 'Wrist', 'Mail'],
      ["Warden's Resolve", 'Chest', 'Plate'], ['Waistguard of the Inexorable', 'Waist', 'Plate'],
      ["Hunter's Trophy", 'Neck', ''], ['Signet of Darkhallow', 'Finger', ''],
      ['Corrupted Leggings of the Harbinger', 'Legs', 'Token: Warrior, Shaman, Warlock', 1],
      ['Corrupted Leggings of the Sentinel', 'Legs', 'Token: Paladin, Rogue, Priest', 1],
      ['Corrupted Leggings of the Warden', 'Legs', 'Token: Hunter, Mage, Druid', 1]]],
    ['Umbrinoth', [
      ['Drazhuul, Harvester of Empires', 'Two-Hand', 'Polearm'], ['Felbrand', 'Main Hand', 'Sword'],
      ['Deepburn Mantle', 'Shoulder', 'Cloth'], ['Grips of Tortured Worlds', 'Hands', 'Cloth'],
      ['Legwraps of Gathering Flame', 'Legs', 'Cloth'], ['Demonhide Harness', 'Chest', 'Leather'],
      ['Mooncrusher Handguards', 'Hands', 'Leather'], ['Warhide Vest', 'Chest', ''],
      ['Legion Commander Mantle', 'Shoulder', ''], ['Defiance Waistcord', 'Waist', ''],
      ['Skullforged Pauldrons', 'Shoulder', 'Mail'], ["Legionmaster's Handgrips", 'Hands', 'Mail'],
      ['Felclaw Gauntlets', 'Hands', 'Mail'], ['Darklash Girdle', 'Waist', 'Mail'],
      ['Pit Lord Pauldrons', 'Shoulder', 'Plate'], ['Doomseer Breastplate', 'Chest', 'Plate'],
      ['Fallen World Girdle', 'Waist', ''], ['Drape of the Black March', 'Back', ''],
      ["Umbrinoth's Heart", 'Neck', ''], ['Left Tusk of Umbrinoth', '', ''], ['Right Tusk of Umbrinoth', '', '']]],
    ['Trash', [
      ['Ancient Verdict', 'Two-Hand', 'Mace'], ['Barrow Bastion', 'Off Hand', 'Shield'],
      ['Rootsilk Cuffs', 'Wrist', 'Cloth'], ['Ring of Feral Hunger', 'Finger', '']]]
  ]
};

export const TOKG = { Warden: ['Hunter', 'Mage', 'Druid'], Harbinger: ['Warrior', 'Shaman', 'Warlock'], Sentinel: ['Paladin', 'Rogue', 'Priest'] };
