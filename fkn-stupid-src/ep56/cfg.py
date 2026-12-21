LINES = ["His windshield was frozen. One thin layer of ice.", "He scraped for an hour. One tiny FUCKING peephole!", "So he poured hot water on it.", "The whole FUCKING car froze! Into an ice cube.",
 "He hit it with a hammer. The hammer bounced.", "So he plugged in a hair dryer.", "Then ten hair dryers.", "The whole street's power went out.",
 "A cop sprinted in to yell at him.", "So much hot FUCKING air, the ice melted.", "Clear windshield. Finally.", "Then night fell. And it froze again."]
KEYS = [('frozen0', 0, 'frozen'), ('thin', 0, 'thin'), ('ice0', 0, 'ice'), ('scraped', 1, 'scraped'), ('hour', 1, 'hour'), ('tiny', 1, 'tiny'), ('fucking1', 1, 'fucking'), ('peephole', 1, 'peephole'),
 ('poured', 2, 'poured'), ('hot2', 2, 'hot'), ('water', 2, 'water'), ('whole3', 3, 'whole'), ('fucking2', 3, 'fucking'), ('froze3', 3, 'froze'), ('cube', 3, 'cube'),
 ('hit', 4, 'hit'), ('hammer4', 4, 'hammer', 2), ('bounced', 4, 'bounced'), ('plugged', 5, 'plugged'), ('dryer5', 5, 'dryer'), ('ten', 6, 'ten'), ('dryers6', 6, 'dryers'),
 ('power', 7, 'power'), ('out', 7, 'out'), ('cop8', 8, 'cop'), ('sprinted', 8, 'sprinted'), ('yell', 8, 'yell'), ('hot9', 9, 'hot'), ('fucking3', 9, 'fucking'), ('air', 9, 'air'), ('melted', 9, 'melted'),
 ('clear', 10, 'clear'), ('finally', 10, 'finally'), ('night', 11, 'night'), ('fell', 11, 'fell'), ('froze11', 11, 'froze'), ('again', 11, 'again')]
CAPS = ['His windshield was frozen. *One thin layer of ice.*', 'He scraped for an hour. *One tiny F•CKING peephole!*', 'So he poured *hot water on it.*', 'The whole *F•CKING car froze!* Into an ice cube.',
 'He hit it with a hammer. *The hammer bounced.*', 'So he plugged in *a hair dryer.*', 'Then *ten hair dryers.*', 'The whole street’s *power went out.*',
 'A cop sprinted in *to yell at him.*', 'So much hot *F•CKING air,* the ice melted.', 'Clear windshield. *Finally.*', 'Then night fell. *And it froze again.*']
