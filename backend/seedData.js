const kathmanduRestaurants = [
  {
    name: "Fire and Ice Pizzeria",
    cuisine: "Italian / Pizza",
    location: "Tridevi Sadak, Thamel, Kathmandu",
    rating: 4.8,
    avgPrice: "Rs. 1,400 for two",
    busyHours: "Peak rush: 7:00 PM – 9:00 PM (Weekends very busy)",
    openingHours: "11:00 AM – 10:00 PM",
    phone: "+977 1-4250210",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Fire+and+Ice+Pizzeria+Thamel+Kathmandu",
    description: "Renowned Italian pizzeria in the heart of Thamel, serving authentic wood-fired pizzas, homemade pastas, and artisanal gelato since 1994.",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80",
    reviews: [
      {
        author: "Aarav Sharma",
        rating: 5,
        comment: "Best thin crust pizza in Kathmandu! Extremely consistent quality. The Quattro Formaggi is unmissable.",
        date: "2026-11-15"
      },
      {
        author: "Pooja Shrestha",
        rating: 4,
        comment: "Great lively atmosphere. Usually busy around dinner, so reserve early if you are coming with a large group.",
        date: "2026-11-02"
      }
    ]
  },
  {
    name: "Bhojan Griha",
    cuisine: "Traditional Nepali / Newari",
    location: "Dilli Bazar, Kathmandu",
    rating: 4.7,
    avgPrice: "Rs. 2,200 for two",
    busyHours: "Dinner show rush: 6:30 PM – 8:30 PM",
    openingHours: "12:00 PM – 10:00 PM",
    phone: "+977 1-4416423",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Bhojan+Griha+Dilli+Bazar+Kathmandu",
    description: "Restored 150-year-old historic mansion offering traditional multi-course Nepali feasts accompanied by folk music and cultural dance.",
    image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80",
    reviews: [
      {
        author: "Elena Rostova",
        rating: 5,
        comment: "Magical dining experience! The traditional hospitality, Newari dishes, and live cultural performance are top-tier.",
        date: "2026-10-24"
      },
      {
        author: "Bikash Thapa",
        rating: 4.5,
        comment: "Heritage building is breathtaking. Excellent place to host foreign guests or celebrate special family occasions.",
        date: "2026-10-10"
      }
    ]
  },
  {
    name: "OR2K",
    cuisine: "Middle Eastern / Mediterranean / Vegetarian",
    location: "Mandala Street, Thamel, Kathmandu",
    rating: 4.6,
    avgPrice: "Rs. 1,100 for two",
    busyHours: "Busy for lunch (1:00 PM) & evening chill (6:00 PM – 8:30 PM)",
    openingHours: "9:00 AM – 11:00 PM",
    phone: "+977 1-4422097",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=OR2K+Mandala+Street+Thamel+Kathmandu",
    description: "Cozy, bohemian floor-seating restaurant famous for hummus platters, falafel, shakshuka, and vibrant vegetarian dining.",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800&auto=format&fit=crop&q=80",
    reviews: [
      {
        author: "Suman Joshi",
        rating: 5,
        comment: "The OR2K combo platter and fresh mint lemonade are legendary. Perfect place to relax without shoes.",
        date: "2026-11-20"
      },
      {
        author: "Claire Dupont",
        rating: 4.5,
        comment: "Relaxed artistic vibe, lots of comfortable floor cushions, and flavorful vegan options.",
        date: "2026-11-12"
      }
    ]
  },
  {
    name: "Le Sherpa",
    cuisine: "European Fine Dining",
    location: "Ramhiti, Maharajgunj, Kathmandu",
    rating: 4.9,
    avgPrice: "Rs. 3,500 for two",
    busyHours: "Dinner: 7:30 PM – 9:30 PM (Saturday farmers market daytime)",
    openingHours: "12:00 PM – 10:00 PM",
    phone: "+977 1-4006589",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Le+Sherpa+Maharajgunj+Kathmandu",
    description: "Sophisticated garden dining offering contemporary European cuisine, fine wines, and an artisanal weekend farmers market.",
    image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=800&auto=format&fit=crop&q=80",
    reviews: [
      {
        author: "Prasanna Adhikari",
        rating: 5,
        comment: "Arguably the finest dining atmosphere in town. Incredible duck breast and wine pairings.",
        date: "2026-11-18"
      }
    ]
  },
  {
    name: "Kaiser Cafe",
    cuisine: "Continental / European",
    location: "Garden of Dreams, Thamel, Kathmandu",
    rating: 4.5,
    avgPrice: "Rs. 1,600 for two",
    busyHours: "Afternoon tea & sunset: 3:00 PM – 5:30 PM",
    openingHours: "9:00 AM – 9:00 PM",
    phone: "+977 1-4425780",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Kaiser+Cafe+Garden+of+Dreams+Kathmandu",
    description: "Tranquil dining inside the neoclassical Garden of Dreams, serving gourmet breakfasts, Viennese coffee, and continental lunches.",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=80",
    reviews: [
      {
        author: "Nisha Maharjan",
        rating: 4.5,
        comment: "An oasis of calm right next to bustling Thamel. Great coffee and apple strudel.",
        date: "2026-10-30"
      }
    ]
  },
  {
    name: "Thamel House Restaurant",
    cuisine: "Authentic Newari & Nepali",
    location: "Thamel, Kathmandu",
    rating: 4.6,
    avgPrice: "Rs. 2,000 for two",
    busyHours: "Dinner hours: 7:00 PM – 9:00 PM",
    openingHours: "11:30 AM – 10:00 PM",
    phone: "+977 1-4410388",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Thamel+House+Restaurant+Kathmandu",
    description: "Set in a traditional Newari heritage building, serving royal multi-course banquets crafted with organic local Himalayan ingredients.",
    image: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&auto=format&fit=crop&q=80",
    reviews: [
      {
        author: "Rohan Tamang",
        rating: 5,
        comment: "Authentic taste of Kathmandu heritage. The Samay Baji set and choila were delicious.",
        date: "2026-11-05"
      }
    ]
  },
  {
    name: "Roadhouse Cafe",
    cuisine: "Italian / Wood-Fired Pizza",
    location: "Jhamsikhel, Lalitpur",
    rating: 4.7,
    avgPrice: "Rs. 1,500 for two",
    busyHours: "Peak evening: 6:30 PM – 9:30 PM (Friday & Saturday crowded)",
    openingHours: "11:00 AM – 10:30 PM",
    phone: "+977 1-5526049",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Roadhouse+Cafe+Jhamsikhel+Lalitpur",
    description: "Relaxed rustic ambience known for gourmet pizzas, craft drinks, and warm patio dining in Kathmandu Valley's culinary corridor.",
    image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=800&auto=format&fit=crop&q=80",
    reviews: [
      {
        author: "Kritika Basnet",
        rating: 4.8,
        comment: "Smoked chicken pizza with rocket leaves is our family favorite. Cozy courtyard seating.",
        date: "2026-11-22"
      }
    ]
  },
  {
    name: "Dalle Restaurant",
    cuisine: "Nepali / Himalayan Casual",
    location: "Kamaladi, Kathmandu",
    rating: 4.5,
    avgPrice: "Rs. 750 for two",
    busyHours: "Lunch crowd: 12:30 PM – 2:30 PM",
    openingHours: "10:30 AM – 9:30 PM",
    phone: "+977 1-4245678",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Dalle+Restaurant+Kamaladi+Kathmandu",
    description: "Contemporary casual dining famous for spicy Dalle momos, fiery chilli bowls, and authentic Kathmandu street flavors.",
    image: "https://images.unsplash.com/photo-1625398407796-82650a8c135f?w=800&auto=format&fit=crop&q=80",
    reviews: [
      {
        author: "Anish Karki",
        rating: 4.5,
        comment: "Unmatched spicy kick! Fast service, clean environment, and very reasonable prices.",
        date: "2026-11-14"
      }
    ]
  },
  {
    name: "Himalayan Java Coffee",
    cuisine: "Artisan Cafe & Bakery",
    location: "Tridevi Marg, Thamel, Kathmandu",
    rating: 4.6,
    avgPrice: "Rs. 800 for two",
    busyHours: "Morning rush: 9:00 AM – 11:30 AM",
    openingHours: "7:00 AM – 9:30 PM",
    phone: "+977 1-4422519",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Himalayan+Java+Coffee+Thamel+Kathmandu",
    description: "Nepal's pioneer specialty coffee house roasting homegrown organic beans alongside fresh pastries and wholesome breakfast.",
    image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&auto=format&fit=crop&q=80",
    reviews: [
      {
        author: "Samir Gautam",
        rating: 5,
        comment: "Consistent specialty coffee from local hills. Quiet corner tables upstairs to read or work.",
        date: "2026-11-19"
      }
    ]
  },
  {
    name: "Mezze by Roadhouse",
    cuisine: "Mediterranean & Grill",
    location: "Durbarmarg, Kathmandu",
    rating: 4.7,
    avgPrice: "Rs. 2,500 for two",
    busyHours: "Sunset & Dinner: 6:00 PM – 9:30 PM",
    openingHours: "11:30 AM – 10:30 PM",
    phone: "+977 1-4223087",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=Mezze+by+Roadhouse+Durbarmarg+Kathmandu",
    description: "Stylish rooftop terrace overlooking Narayanhiti Palace, offering charcoal grills, craft cocktails, tapas, and Mediterranean classics.",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80",
    reviews: [
      {
        author: "Ashmita Rana",
        rating: 4.7,
        comment: "Stunning rooftop view of Durbarmarg. Excellent mezze platter and grilled salmon.",
        date: "2026-11-21"
      }
    ]
  }
];

module.exports = kathmanduRestaurants;
