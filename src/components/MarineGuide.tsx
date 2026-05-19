import React, { useState } from 'react';
import { MarineSpecies } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Info, X, MapPin, Ruler, Sparkles } from 'lucide-react';
import doryLogo from '../../dory-logo.png';
import { translations, Language } from '../translations';

interface MarineGuideProps {
  language: Language;
}

const SPECIES_DATA: MarineSpecies[] = [
  // --- TURTLES (10) ---
  {
    id: 't1',
    name: 'Green Sea Turtle',
    scientificName: 'Chelonia mydas',
    category: 'turtle',
    description: 'Large sea turtles found in tropical and subtropical coastal waters. They are named for the greenish color of their cartilage and fat.',
    habitat: 'Tropical and subtropical coastal waters',
    size: 'Up to 1.5 meters',
    behavior: 'Migratory, herbivorous as adults, known for long-distance travel.',
    funFact: 'They can hold their breath for up to five hours under water!',
    foundIn: ['Atlantic Ocean', 'Pacific Ocean', 'Indian Ocean'],
  },
  {
    id: 't2',
    name: 'Hawksbill Turtle',
    scientificName: 'Eretmochelys imbricata',
    category: 'turtle',
    description: 'Critically endangered sea turtle known for its beautiful patterned shell and hawk-like beak used to reach into reef crevices.',
    habitat: 'Tropical coral reefs',
    size: '60-90 cm',
    behavior: 'Specialized sponge feeder, helps maintain reef health.',
    funFact: 'Their shells are the primary source of "tortoiseshell" material used in jewelry.',
    foundIn: ['Caribbean', 'Indo-Pacific'],
  },
  {
    id: 't3',
    name: 'Leatherback Turtle',
    scientificName: 'Dermochelys coriacea',
    category: 'turtle',
    description: 'The largest of all living turtles, unique for its lack of a bony shell, instead having a leathery, oily skin.',
    habitat: 'Open ocean, temperate and tropical waters',
    size: 'Up to 2.2 meters',
    behavior: 'Deep divers, can reach depths of 1,200 meters.',
    funFact: 'They primarily eat jellyfish and can consume their own body weight in a day.',
    foundIn: ['Atlantic', 'Pacific', 'Indian Oceans'],
  },
  {
    id: 't4',
    name: 'Loggerhead Turtle',
    scientificName: 'Caretta caretta',
    category: 'turtle',
    description: 'Named for their large heads and powerful jaws, allowing them to crush hard-shelled prey like crabs and whelks.',
    habitat: 'Coastal bays and open ocean',
    size: '90-110 cm',
    behavior: 'Highly migratory, often traveling thousands of miles.',
    funFact: 'They are the most common sea turtle species in the United States.',
    foundIn: ['Mediterranean', 'Atlantic', 'Pacific'],
  },
  {
    id: 't5',
    name: 'Kemp\'s Ridley Turtle',
    scientificName: 'Lepidochelys kempii',
    category: 'turtle',
    description: 'The rarest and most endangered sea turtle in the world, known for their synchronized mass nesting called "arribadas".',
    habitat: 'Gulf of Mexico and Atlantic coast',
    size: '60-70 cm',
    behavior: 'Primarily feeds on crabs and other crustaceans.',
    funFact: 'They are the smallest species of sea turtle.',
    foundIn: ['Gulf of Mexico', 'North Atlantic'],
  },
  {
    id: 't6',
    name: 'Olive Ridley Turtle',
    scientificName: 'Lepidochelys olivacea',
    category: 'turtle',
    description: 'Named for its olive-green shell, it is the most abundant sea turtle species globally.',
    habitat: 'Tropical and warm temperate waters',
    size: '60-70 cm',
    behavior: 'Known for spectacular mass nesting events on specific beaches.',
    funFact: 'They can nest up to three times per season.',
    foundIn: ['Pacific', 'Indian', 'South Atlantic'],
  },
  {
    id: 't7',
    name: 'Flatback Turtle',
    scientificName: 'Natator depressus',
    category: 'turtle',
    description: 'A sea turtle with a uniquely flat carapace, found only in the waters around Australia.',
    habitat: 'Shallow, soft-bottomed coastal waters',
    size: '90-100 cm',
    behavior: 'Stays closer to shore compared to other sea turtles.',
    funFact: 'Unlike other sea turtles, their eggs are much larger and fewer in number.',
    foundIn: ['Australian Continental Shelf'],
  },
  {
    id: 't8',
    name: 'Diamondback Terrapin',
    scientificName: 'Malaclemys terrapin',
    category: 'turtle',
    description: 'A species of turtle native to the brackish coastal tidal marshes of the eastern and southern United States.',
    habitat: 'Brackish marshes and estuaries',
    size: '13-23 cm',
    behavior: 'Highly adapted to salt water, with special glands to excrete salt.',
    funFact: 'They are the only turtle in the US that lives exclusively in brackish water.',
    foundIn: ['US Atlantic Coast', 'Gulf Coast'],
  },
  {
    id: 't9',
    name: 'Black Sea Turtle',
    scientificName: 'Chelonia mydas agassizii',
    category: 'turtle',
    description: 'A subspecies of the Green Sea Turtle with a darker, more teardrop-shaped shell.',
    habitat: 'Eastern Pacific coastal waters',
    size: 'Up to 1.2 meters',
    behavior: 'Herbivorous, feeds primarily on sea grasses and algae.',
    funFact: 'Their status as a separate species is still debated by scientists.',
    foundIn: ['Galapagos Islands', 'Pacific Coast of Americas'],
  },
  {
    id: 't10',
    name: 'Galapagos Green Turtle',
    scientificName: 'Chelonia mydas (Galapagos population)',
    category: 'turtle',
    description: 'A distinct population of green turtles that nests exclusively in the Galapagos archipelago.',
    habitat: 'Galapagos coastal waters',
    size: 'Up to 1.4 meters',
    behavior: 'Known for feeding on unique algae species found only in the islands.',
    funFact: 'They are one of the most studied turtle populations in the world.',
    foundIn: ['Galapagos Islands'],
  },

  // --- FISH (10) ---
  {
    id: 'f1',
    name: 'Great White Shark',
    scientificName: 'Carcharodon carcharias',
    category: 'fish',
    description: 'A large lamniform shark found in the coastal surface waters of all the major oceans. It is notable for its size and predatory nature.',
    habitat: 'Coastal and offshore waters',
    size: 'Up to 6 meters',
    behavior: 'Apex predator, known for breaching, highly migratory.',
    funFact: 'They have a sixth sense called electroreception, allowing them to detect electrical fields emitted by living animals.',
    foundIn: ['Atlantic Ocean', 'Pacific Ocean', 'Indian Ocean', 'Mediterranean Sea'],
  },
  {
    id: 'f2',
    name: 'Clownfish',
    scientificName: 'Amphiprioninae',
    category: 'fish',
    description: 'Brightly colored fish known for their distinctive orange and white stripes. They form mutualistic relationships with sea anemones.',
    habitat: 'Coral reefs, shallow waters',
    size: '10-18 cm',
    behavior: 'Lives in symbiosis with sea anemones, territorial.',
    funFact: 'All clownfish are born male and can change to female if needed!',
    foundIn: ['Indo-Pacific', 'Red Sea', 'Great Barrier Reef'],
  },
  {
    id: 'f3',
    name: 'Blue Tang',
    scientificName: 'Paracanthurus hepatus',
    category: 'fish',
    description: 'A species of Indo-Pacific surgeonfish known for its vibrant royal blue body, yellow tail, and black "palette" markings.',
    habitat: 'Coral reefs across the Indo-Pacific',
    size: 'Up to 30 cm',
    behavior: 'Social, often found in small groups, grazes on algae.',
    funFact: 'Blue tangs have sharp, venomous spines at the base of their tail for defense.',
    foundIn: ['Indo-Pacific', 'Great Barrier Reef'],
  },
  {
    id: 'f4',
    name: 'Whale Shark',
    scientificName: 'Rhincodon typus',
    category: 'fish',
    description: 'The largest known extant fish species, a slow-moving, filter-feeding carpet shark.',
    habitat: 'Open tropical and warm-temperate oceans',
    size: 'Up to 18 meters',
    behavior: 'Gentle giants, filter feeders that eat plankton and small fish.',
    funFact: 'The pattern of spots on their skin is unique to each individual, like a fingerprint.',
    foundIn: ['All tropical and warm oceans'],
  },
  {
    id: 'f5',
    name: 'Manta Ray',
    scientificName: 'Mobula birostris',
    category: 'fish',
    description: 'Large rays with triangular pectoral fins and horn-shaped cephalic fins.',
    habitat: 'Tropical, subtropical, and temperate waters',
    size: 'Up to 7 meters (wingspan)',
    behavior: 'Filter feeders, known for leaping out of the water.',
    funFact: 'They have the largest brain-to-body ratio of any cold-blooded fish.',
    foundIn: ['Worldwide tropical and temperate seas'],
  },
  {
    id: 'f6',
    name: 'Hammerhead Shark',
    scientificName: 'Sphyrna lewini',
    category: 'fish',
    description: 'Named for the unusual and distinctive structure of their heads, which are flattened and laterally extended into a "hammer" shape.',
    habitat: 'Coastal-pelagic and semi-oceanic',
    size: 'Up to 4 meters',
    behavior: 'Often found in large schools during the day.',
    funFact: 'Their wide-set eyes give them a 360-degree view of their surroundings.',
    foundIn: ['Tropical and warm temperate waters'],
  },
  {
    id: 'f7',
    name: 'Lionfish',
    scientificName: 'Pterois volitans',
    category: 'fish',
    description: 'Beautiful but venomous fish known for their red, white, and black bands and flowing fins.',
    habitat: 'Coral reefs and rocky crevices',
    size: 'Up to 45 cm',
    behavior: 'Nocturnal hunters, uses venomous spines for defense.',
    funFact: 'They are an invasive species in the Atlantic and Caribbean, with no natural predators.',
    foundIn: ['Indo-Pacific', 'Invasive in Atlantic'],
  },
  {
    id: 'f8',
    name: 'Seahorse',
    scientificName: 'Hippocampus',
    category: 'fish',
    description: 'Small marine fish with a head and neck suggestive of a horse and a curled prehensile tail.',
    habitat: 'Seagrass beds, coral reefs, mangroves',
    size: '2-35 cm',
    behavior: 'Slow swimmers, uses tail to anchor to vegetation.',
    funFact: 'Seahorses are the only species where the male carries the babies and gives birth.',
    foundIn: ['Worldwide temperate and tropical waters'],
  },
  {
    id: 'f9',
    name: 'Bluefin Tuna',
    scientificName: 'Thunnus thynnus',
    category: 'fish',
    description: 'Powerful, fast-swimming predatory fish with a streamlined body built for speed.',
    habitat: 'Open ocean (pelagic)',
    size: 'Up to 3 meters',
    behavior: 'Highly migratory, can swim at speeds over 40 mph.',
    funFact: 'They are warm-blooded, which is rare for fish, allowing them to thrive in cold waters.',
    foundIn: ['Atlantic Ocean', 'Mediterranean Sea'],
  },
  {
    id: 'f10',
    name: 'Moray Eel',
    scientificName: 'Muraenidae',
    category: 'fish',
    description: 'Snake-like fish with powerful jaws and sharp teeth, often found hiding in reef crevices.',
    habitat: 'Coral reefs and rocky areas',
    size: 'Up to 3 meters',
    behavior: 'Nocturnal hunters, often seen with only their heads poking out.',
    funFact: 'They have a second set of jaws in their throat called pharyngeal jaws to help swallow prey.',
    foundIn: ['Tropical and temperate seas'],
  },

  // --- MAMMALS (10) ---
  {
    id: 'm1',
    name: 'Humpback Whale',
    scientificName: 'Megaptera novaeangliae',
    category: 'mammal',
    description: 'A species of baleen whale known for its complex songs and acrobatic breaching behavior.',
    habitat: 'Oceans and seas worldwide',
    size: '12-16 meters',
    behavior: 'Highly social, migratory, known for bubble-net feeding.',
    funFact: 'Humpback whales can travel up to 16,000 miles in a single year during migration.',
    foundIn: ['All major oceans'],
  },
  {
    id: 'm2',
    name: 'Bottlenose Dolphin',
    scientificName: 'Tursiops truncatus',
    category: 'mammal',
    description: 'Intelligent and social marine mammals known for their curved mouths that give them a "smiling" appearance.',
    habitat: 'Warm and temperate oceans worldwide',
    size: '2-4 meters',
    behavior: 'Highly social, uses echolocation, known for playful behavior.',
    funFact: 'Dolphins have individual "signature whistles" that act like names to identify each other.',
    foundIn: ['Atlantic Ocean', 'Pacific Ocean', 'Indian Ocean'],
  },
  {
    id: 'm3',
    name: 'Blue Whale',
    scientificName: 'Balaenoptera musculus',
    category: 'mammal',
    description: 'The largest animal ever known to have existed on Earth.',
    habitat: 'All oceans except the Arctic',
    size: 'Up to 30 meters',
    behavior: 'Solitary or in small groups, filter feeds on krill.',
    funFact: 'A blue whale\'s heart is the size of a bumper car.',
    foundIn: ['Worldwide Oceans'],
  },
  {
    id: 'm4',
    name: 'Orca (Killer Whale)',
    scientificName: 'Orcinus orca',
    category: 'mammal',
    description: 'The largest member of the dolphin family, a highly intelligent apex predator.',
    habitat: 'All oceans, from Arctic to Antarctic',
    size: '6-8 meters',
    behavior: 'Lives in complex family groups called pods, uses sophisticated hunting techniques.',
    funFact: 'Different orca pods have their own unique "dialects" of vocalizations.',
    foundIn: ['Global Oceans'],
  },
  {
    id: 'm5',
    name: 'Manatee',
    scientificName: 'Trichechus',
    category: 'mammal',
    description: 'Large, slow-moving aquatic mammals often called "sea cows".',
    habitat: 'Shallow coastal waters and rivers',
    size: '3-4 meters',
    behavior: 'Gentle herbivores, spends most of the day eating and resting.',
    funFact: 'Their closest living land relative is the elephant.',
    foundIn: ['Caribbean', 'Gulf of Mexico', 'Amazon Basin'],
  },
  {
    id: 'm6',
    name: 'Sea Otter',
    scientificName: 'Enhydra lutris',
    category: 'mammal',
    description: 'Smallest marine mammal, known for its thick fur and habit of floating on its back.',
    habitat: 'Nearshore coastal waters',
    size: '1-1.5 meters',
    behavior: 'Uses tools (rocks) to break open shells, very social.',
    funFact: 'They have the densest fur of any animal, with up to a million hairs per square inch.',
    foundIn: ['North Pacific Coast'],
  },
  {
    id: 'm7',
    name: 'California Sea Lion',
    scientificName: 'Zalophus californianus',
    category: 'mammal',
    description: 'Playful and intelligent pinnipeds known for their barking calls and agility.',
    habitat: 'Coastal waters and rocky shores',
    size: '2-2.5 meters',
    behavior: 'Highly social, often seen sunning themselves in large groups.',
    funFact: 'They can dive to depths of 274 meters and stay underwater for 10 minutes.',
    foundIn: ['Eastern North Pacific'],
  },
  {
    id: 'm8',
    name: 'Narwhal',
    scientificName: 'Monodon monoceros',
    category: 'mammal',
    description: 'The "unicorn of the sea," known for the long, spiral tusk protruding from its head.',
    habitat: 'Arctic waters',
    size: '4-5 meters (plus 2-3m tusk)',
    behavior: 'Deep divers, social, travels in pods.',
    funFact: 'The tusk is actually an enlarged tooth with millions of nerve endings.',
    foundIn: ['Arctic Ocean'],
  },
  {
    id: 'm9',
    name: 'Beluga Whale',
    scientificName: 'Delphinapterus leucas',
    category: 'mammal',
    description: 'Distinctive white whales known for their bulbous foreheads and varied vocalizations.',
    habitat: 'Arctic and sub-Arctic waters',
    size: '3-5 meters',
    behavior: 'Extremely vocal, known as the "canaries of the sea".',
    funFact: 'Unlike most whales, belugas can turn their heads independently of their bodies.',
    foundIn: ['Arctic Ocean', 'St. Lawrence River'],
  },
  {
    id: 'm10',
    name: 'Dugong',
    scientificName: 'Dugong dugon',
    category: 'mammal',
    description: 'A cousin of the manatee, found in the warm coastal waters of the Indo-Pacific.',
    habitat: 'Shallow tropical coastal waters',
    size: '3 meters',
    behavior: 'Strictly herbivorous, grazes on seagrass.',
    funFact: 'They have a fluked tail like a whale, unlike the paddle-shaped tail of a manatee.',
    foundIn: ['Indo-West Pacific'],
  },

  // --- INVERTEBRATES (10) ---
  {
    id: 'i1',
    name: 'Giant Pacific Octopus',
    scientificName: 'Enteroctopus dofleini',
    category: 'invertebrate',
    description: 'The largest and longest-lived species of octopus. They are highly intelligent and capable of complex problem-solving.',
    habitat: 'North Pacific Ocean',
    size: 'Up to 9 meters (arm span)',
    behavior: 'Solitary, nocturnal, masters of camouflage.',
    funFact: 'They have three hearts and blue blood!',
    foundIn: ['North Pacific', 'Japan', 'California'],
  },
  {
    id: 'i2',
    name: 'Box Jellyfish',
    scientificName: 'Chironex fleckeri',
    category: 'invertebrate',
    description: 'One of the most venomous creatures in the world, with a cube-shaped bell.',
    habitat: 'Coastal waters of Northern Australia and Indo-Pacific',
    size: 'Up to 3 meters (tentacles)',
    behavior: 'Active hunters, can swim faster than most jellyfish.',
    funFact: 'They have 24 eyes, some of which are surprisingly sophisticated.',
    foundIn: ['Northern Australia', 'Southeast Asia'],
  },
  {
    id: 'i3',
    name: 'Giant Squid',
    scientificName: 'Architeuthis dux',
    category: 'invertebrate',
    description: 'A deep-ocean dwelling squid that can grow to tremendous sizes, long a subject of maritime legend.',
    habitat: 'Deep ocean (mesopelagic and bathypelagic)',
    size: 'Up to 13 meters',
    behavior: 'Rarely seen alive, elusive predator of the deep.',
    funFact: 'Their eyes are the size of dinner plates, the largest in the animal kingdom.',
    foundIn: ['All major oceans (deep water)'],
  },
  {
    id: 'i4',
    name: 'Caribbean Spiny Lobster',
    scientificName: 'Panulirus argus',
    category: 'invertebrate',
    description: 'A clawless lobster known for its long antennae and social migration behavior.',
    habitat: 'Coral reefs and seagrass beds',
    size: 'Up to 60 cm',
    behavior: 'Known for forming long "conga lines" when migrating to deeper water.',
    funFact: 'They use their long antennae to ward off predators and communicate.',
    foundIn: ['Caribbean Sea', 'Gulf of Mexico'],
  },
  {
    id: 'i5',
    name: 'Moon Jellyfish',
    scientificName: 'Aurelia aurita',
    category: 'invertebrate',
    description: 'Common jellyfish with a translucent bell and four horseshoe-shaped gonads visible through the top.',
    habitat: 'Coastal waters worldwide',
    size: '25-40 cm',
    behavior: 'Drifts with currents, feeds on plankton.',
    funFact: 'They are composed of 95% water and have no brain, heart, or blood.',
    foundIn: ['Worldwide Oceans'],
  },
  {
    id: 'i6',
    name: 'Chambered Nautilus',
    scientificName: 'Nautilus pompilius',
    category: 'invertebrate',
    description: 'A "living fossil" that has changed little in millions of years, known for its beautiful spiral shell.',
    habitat: 'Deep slopes of coral reefs',
    size: 'Up to 25 cm',
    behavior: 'Uses jet propulsion to move and regulates buoyancy with gas in its shell.',
    funFact: 'They have up to 90 tentacles, which lack suckers.',
    foundIn: ['Indo-Pacific'],
  },
  {
    id: 'i7',
    name: 'Blue-Ringed Octopus',
    scientificName: 'Hapalochlaena',
    category: 'invertebrate',
    description: 'Small but deadly octopus that displays bright blue rings when threatened.',
    habitat: 'Tide pools and coral reefs',
    size: '12-20 cm',
    behavior: 'Shy and docile unless provoked, carries a powerful neurotoxin.',
    funFact: 'One octopus carries enough venom to kill 26 adult humans within minutes.',
    foundIn: ['Pacific and Indian Oceans'],
  },
  {
    id: 'i8',
    name: 'Mantis Shrimp',
    scientificName: 'Stomatopoda',
    category: 'invertebrate',
    description: 'Vibrantly colored crustaceans known for having the fastest punch in the animal kingdom.',
    habitat: 'Shallow tropical and subtropical waters',
    size: 'Up to 30 cm',
    behavior: 'Aggressive hunters, can break glass aquarium walls with their strike.',
    funFact: 'They have the most complex eyes in the world, capable of seeing polarized light.',
    foundIn: ['Indo-Pacific'],
  },
  {
    id: 'i9',
    name: 'Portuguese Man o\' War',
    scientificName: 'Physalia physalis',
    category: 'invertebrate',
    description: 'Not a true jellyfish, but a siphonophoreâ€”a colony of specialized organisms working together.',
    habitat: 'Open ocean surface',
    size: 'Tentacles up to 30 meters',
    behavior: 'Floats on the surface using a gas-filled bladder.',
    funFact: 'The "sail" can be tilted to catch the wind and steer the colony.',
    foundIn: ['Atlantic', 'Pacific', 'Indian Oceans'],
  },
  {
    id: 'i10',
    name: 'Crown-of-Thorns Starfish',
    scientificName: 'Acanthaster planci',
    category: 'invertebrate',
    description: 'A large starfish covered in venomous spines, known for its destructive impact on coral reefs.',
    habitat: 'Coral reefs',
    size: 'Up to 35 cm',
    behavior: 'Feeds on coral polyps by extruding its stomach.',
    funFact: 'A single starfish can consume up to 6 square meters of living coral per year.',
    foundIn: ['Indo-Pacific'],
  },

  // --- CORALS (10) ---
  {
    id: 'c1',
    name: 'Brain Coral',
    scientificName: 'Diploria labyrinthiformis',
    category: 'coral',
    description: 'A colonial stony coral named for its spheroid shape and grooved surface which resembles a brain.',
    habitat: 'Shallow warm water coral reefs',
    size: 'Up to 1.8 meters in diameter',
    behavior: 'Slow-growing, nocturnal feeders using tentacles to catch plankton.',
    funFact: 'Brain corals can live for up to 900 years!',
    foundIn: ['Caribbean Sea', 'Atlantic Ocean'],
  },
  {
    id: 'c2',
    name: 'Elkhorn Coral',
    scientificName: 'Acropora palmata',
    category: 'coral',
    description: 'A major reef-building coral with thick, branching structures that resemble elk antlers.',
    habitat: 'Shallow, high-energy reef zones',
    size: 'Branches up to 2 meters long',
    behavior: 'Fast-growing, provides critical habitat for many reef fish.',
    funFact: 'They are one of the most important corals for protecting coastlines from waves.',
    foundIn: ['Caribbean', 'Florida Keys', 'Bahamas'],
  },
  {
    id: 'c3',
    name: 'Staghorn Coral',
    scientificName: 'Acropora cervicornis',
    category: 'coral',
    description: 'A branching coral with slender, cylindrical branches that look like deer antlers.',
    habitat: 'Fore-reef and back-reef environments',
    size: 'Branches up to 1.5 meters',
    behavior: 'Forms dense "thickets" that provide shelter for small fish.',
    funFact: 'They can reproduce through fragmentationâ€”broken pieces can grow into new colonies.',
    foundIn: ['Caribbean', 'Gulf of Mexico'],
  },
  {
    id: 'c4',
    name: 'Pillar Coral',
    scientificName: 'Dendrogyra cylindrus',
    category: 'coral',
    description: 'Unique coral that grows in tall, vertical columns from a flat base.',
    habitat: 'Flat or gently sloping reef areas',
    size: 'Columns up to 3 meters tall',
    behavior: 'Unlike most corals, their polyps are often extended during the day.',
    funFact: 'They have a "fuzzy" appearance because of their long polyps.',
    foundIn: ['Caribbean Sea'],
  },
  {
    id: 'c5',
    name: 'Table Coral',
    scientificName: 'Acropora cytherea',
    category: 'coral',
    description: 'Corals that grow in wide, flat horizontal plates to maximize sunlight absorption.',
    habitat: 'Upper reef slopes',
    size: 'Up to 2 meters in diameter',
    behavior: 'Provides shade and shelter for many reef species underneath.',
    funFact: 'Their flat shape makes them vulnerable to storm damage.',
    foundIn: ['Indo-Pacific'],
  },
  {
    id: 'c6',
    name: 'Sea Fan',
    scientificName: 'Gorgoniidae',
    category: 'coral',
    description: 'A type of soft coral that grows in a flat, fan-like pattern perpendicular to the current.',
    habitat: 'Reef walls and areas with strong currents',
    size: 'Up to 1 meter tall',
    behavior: 'Filter feeders that orient themselves to catch passing plankton.',
    funFact: 'They have a flexible skeleton made of a protein called gorgonin.',
    foundIn: ['Worldwide tropical and subtropical reefs'],
  },
  {
    id: 'c7',
    name: 'Bubble Coral',
    scientificName: 'Plerogyra sinuosa',
    category: 'coral',
    description: 'Named for its grape-like "bubbles" which are actually specialized polyps.',
    habitat: 'Protected reef areas and caves',
    size: 'Colonies up to 1 meter',
    behavior: 'Bubbles expand during the day to maximize photosynthesis.',
    funFact: 'At night, the bubbles retract and long stinging tentacles emerge to feed.',
    foundIn: ['Indo-Pacific', 'Red Sea'],
  },
  {
    id: 'c8',
    name: 'Mushroom Coral',
    scientificName: 'Fungiidae',
    category: 'coral',
    description: 'Unique solitary corals that are not attached to the reef as adults.',
    habitat: 'Reef flats and sandy areas',
    size: 'Up to 25 cm',
    behavior: 'Can move slowly across the sea floor and flip themselves over if capsized.',
    funFact: 'They consist of a single, giant polyp.',
    foundIn: ['Indo-Pacific'],
  },
  {
    id: 'c9',
    name: 'Fire Coral',
    scientificName: 'Millepora alcicornis',
    category: 'coral',
    description: 'Not a true coral, but a colonial organism that can deliver a painful sting.',
    habitat: 'Shallow reefs with strong water movement',
    size: 'Varies, can encrust large areas',
    behavior: 'Aggressive competitor for space on the reef.',
    funFact: 'The sting is caused by tiny nematocysts that inject a potent toxin.',
    foundIn: ['Caribbean', 'Atlantic', 'Indo-Pacific'],
  },
  {
    id: 'c10',
    name: 'Star Coral',
    scientificName: 'Montastraea cavernosa',
    category: 'coral',
    description: 'A massive reef-building coral with large, star-shaped polyps.',
    habitat: 'A wide range of reef depths',
    size: 'Colonies up to 2 meters',
    behavior: 'Highly resilient and can thrive in deeper, darker waters.',
    funFact: 'They are one of the most common and important reef-builders in the Atlantic.',
    foundIn: ['Caribbean', 'Atlantic Ocean'],
  }
];

export const MarineGuide: React.FC<MarineGuideProps> = ({ language }) => {
  const t = translations[language];
  const [selected, setSelected] = useState<MarineSpecies | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const categories = [
    { id: 'all', name: language === 'en' ? 'All' : language === 'fr' ? 'Tout' : 'Todo', spec: '' },
    { id: 'fish', name: t.fish, spec: t.fishSpec },
    { id: 'turtle', name: t.turtles, spec: t.turtleSpec },
    { id: 'mammal', name: t.mammals, spec: t.mammalSpec },
    { id: 'invertebrate', name: t.invertebrates, spec: t.invertebrateSpec },
    { id: 'coral', name: t.corals, spec: t.coralSpec }
  ];

  const filteredSpecies = activeCategory === 'all' 
    ? SPECIES_DATA 
    : SPECIES_DATA.filter(s => s.category === activeCategory);

  const currentCategorySpec = categories.find(c => c.id === activeCategory)?.spec;

  return (
    <div className="w-full max-w-7xl mx-auto py-4 space-y-10">
      {/* Header & Categories Organized */}
      <div className="space-y-8">
        <div className="flex items-center gap-6">
          <img src={doryLogo} className="w-24 h-24 object-contain" alt="Dory Logo" />
          <div className="space-y-1">
            <h2 className="text-5xl font-black text-[#1AABE4] tracking-tighter uppercase italic leading-none">
              {t.guideTitle}
            </h2>
            <p className="text-slate-400 font-bold text-lg tracking-tight">
              {t.guideSubtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100/50 rounded-[2.5rem] border border-slate-200/50 w-fit backdrop-blur-sm">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-8 py-3.5 rounded-[2rem] text-[10px] font-black uppercase tracking-[0.25em] transition-all duration-300 ${
                activeCategory === cat.id 
                ? 'bg-[#002b4e] text-white shadow-2xl shadow-[#002b4e]/30 scale-[1.02]' 
                : 'bg-transparent text-[#1AABE4]/30 hover:text-[#1AABE4] hover:bg-white'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Category Specification */}
        <AnimatePresence mode="wait">
          {activeCategory !== 'all' && (
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-[#002b4e]/5 border border-[#002b4e]/10 p-8 rounded-[2.5rem] flex items-center gap-6"
            >
              <div className="p-4 bg-white rounded-2xl shadow-sm">
                <Sparkles className="text-[#1AABE4] w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-[10px] font-black text-[#1AABE4]/40 uppercase tracking-[0.3em]">{t.sensorReading}</h4>
                <p className="text-[#1AABE4] text-lg font-bold leading-tight max-w-3xl">
                  {currentCategorySpec}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      {/* Species Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {filteredSpecies.map((species) => (
            <motion.div
              key={species.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              whileHover={{ y: -4, borderColor: '#002b4e' }}
              onClick={() => setSelected(species)}
              className="bg-white rounded-[2rem] border-2 border-slate-100 p-8 cursor-pointer group transition-all flex flex-col justify-between min-h-[280px] shadow-sm hover:shadow-xl"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <span className="px-4 py-1.5 bg-[#002b4e]/5 rounded-full text-[9px] font-black text-[#1AABE4] uppercase tracking-widest border border-[#002b4e]/10">
                    {t[species.category as keyof typeof t] || species.category}
                  </span>
                  <div className="p-2 bg-slate-50 rounded-xl group-hover:bg-[#002b4e]/5 transition-colors">
                    <Sparkles className="w-4 h-4 text-[#1AABE4]/20 group-hover:text-[#1AABE4] transition-colors" />
                  </div>
                </div>
                
                <div className="space-y-1">
                  <h3 className="text-2xl font-black text-[#1AABE4] tracking-tight group-hover:italic transition-all">
                    {species.name}
                  </h3>
                  <p className="text-slate-400 text-xs italic font-bold tracking-tight">
                    {species.scientificName}
                  </p>
                </div>

                <p className="text-slate-500 text-sm leading-relaxed line-clamp-3 font-medium">
                  {species.description}
                </p>
              </div>

              <div className="pt-6 flex items-center gap-2 text-[#1AABE4] font-black text-[10px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
                <span>{language === 'en' ? 'View Details' : language === 'fr' ? 'Voir DÃ©tails' : 'Ver Detalles'}</span>
                <div className="w-4 h-[1px] bg-[#002b4e]" />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-[#002b4e]/60 backdrop-blur-xl"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 40, opacity: 0 }}
              className="bg-[#002b4e] border border-white/10 rounded-[3rem] overflow-hidden max-w-4xl w-full shadow-2xl relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header - Text Only */}
              <div className="p-8 md:p-10 flex items-center justify-between border-b border-white/5">
                <div className="space-y-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="px-3 py-1 bg-white/10 rounded-full text-[9px] font-black text-white uppercase tracking-widest border border-white/10">
                      {t[selected.category as keyof typeof t] || selected.category}
                    </span>
                  </div>
                  <h3 className="text-5xl font-black text-white tracking-tighter italic">{selected.name}</h3>
                  <p className="text-white/40 italic font-medium text-xl">{selected.scientificName}</p>
                </div>
                <button 
                  onClick={() => setSelected(null)}
                  className="p-4 bg-white/5 hover:bg-white/10 rounded-full text-white transition-all group"
                >
                  <X className="w-6 h-6 group-hover:rotate-90 transition-transform" />
                </button>
              </div>
              
              <div className="p-8 md:p-10 space-y-10 max-h-[70vh] overflow-y-auto custom-scrollbar">
                {/* Description */}
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">{t.description}</h4>
                  <p className="text-white/80 text-xl leading-relaxed font-medium">
                    {selected.description}
                  </p>
                </div>

                {/* Grid Specs (Habitat & Size) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white/5 border border-white/5 p-8 rounded-[2rem] space-y-3">
                    <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">{t.habitat}</h4>
                    <p className="text-white text-xl font-bold">{selected.habitat}</p>
                  </div>
                  <div className="bg-white/5 border border-white/5 p-8 rounded-[2rem] space-y-3">
                    <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">{t.size}</h4>
                    <p className="text-white text-xl font-bold">{selected.size}</p>
                  </div>
                </div>

                {/* Behavior */}
                <div className="bg-white/5 border border-white/5 p-8 rounded-[2rem] space-y-3">
                  <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">{t.behavior}</h4>
                  <p className="text-white text-xl font-bold">{selected.behavior}</p>
                </div>

                {/* Fun Fact Card */}
                <div className="bg-cyan-500/10 border border-cyan-500/20 p-8 rounded-[2rem] flex items-start gap-6">
                  <div className="p-3 bg-cyan-500/20 rounded-2xl">
                    <Info className="text-cyan-400 w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-black text-cyan-400/60 uppercase tracking-[0.3em]">{t.funFact}</h4>
                    <p className="text-white text-xl font-bold leading-tight">{selected.funFact}</p>
                  </div>
                </div>

                {/* Found In Tags */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="text-white/20 w-4 h-4" />
                    <h4 className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">{t.foundIn}</h4>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {selected.foundIn.map((place, i) => (
                      <span key={i} className="px-5 py-2 bg-[#00a3e0]/20 border border-[#00a3e0]/30 rounded-full text-xs font-black text-[#00a3e0] uppercase tracking-widest">
                        {place}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
