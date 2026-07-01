// api.js - Handle TMDB API requests

// TODO: Replace with an actual TMDB API key
const API_KEY = 'YOUR_TMDB_API_KEY';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

export async function fetchTrendingMovies() {
  if(API_KEY === 'YOUR_TMDB_API_KEY') {
    console.warn('API key is missing, returning mock data.');
    return getMockMovies();
  }
  
  try {
    const response = await fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}`);
    const data = await response.json();
    return data.results;
  } catch (error) {
    console.error('Error fetching trending movies:', error);
    return [];
  }
}

export async function searchMovies(query) {
  if(API_KEY === 'YOUR_TMDB_API_KEY') {
    return getMockMovies().filter(m => m.title.toLowerCase().includes(query.toLowerCase()));
  }

  try {
    const response = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
    const data = await response.json();
    return data.results;
  } catch (error) {
    console.error('Error searching movies:', error);
    return [];
  }
}

export async function fetchMovieDetails(id) {
  if(API_KEY === 'YOUR_TMDB_API_KEY') {
    return getMockMovies().find(m => m.id === id) || null;
  }

  try {
    const response = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching movie details:', error);
    return null;
  }
}

export function getImageUrl(path) {
  if(!path) return 'https://via.placeholder.com/500x750?text=No+Poster';
  if(path.startsWith('http')) return path; // for mock data
  return `${IMAGE_BASE_URL}${path}`;
}

// Fallback Mock Data for UI testing without API key
function getMockMovies() {
  return [
    {
      id: 1,
      title: "Inception",
      release_date: "2010-07-16",
      vote_average: 8.8,
      overview: "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.",
      poster_path: "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
      original_language: "en"
    },
    {
      id: 5,
      title: "Leo",
      release_date: "2023-10-19",
      vote_average: 7.7,
      overview: "Parthiban is a mild-mannered cafe owner in Kashmir, who fends off a gang of murderous thugs and gains attention from a drug cartel claiming he was once a part of them.",
      poster_path: "https://image.tmdb.org/t/p/w500/pD6sL4vwnI8ILd3Pp0SOMmKY3H2.jpg",
      original_language: "ta"
    },
    {
      id: 6,
      title: "Vikram",
      release_date: "2022-06-03",
      vote_average: 8.3,
      overview: "A special investigator discovers a case of serial killings is not what it seems to be, and leading down this path is only going to end in a war between everyone involved.",
      poster_path: "https://image.tmdb.org/t/p/w500/1pMBWqx530qYw9u82rVNTKovZ4a.jpg",
      original_language: "ta"
    },
    {
      id: 2,
      title: "The Dark Knight",
      release_date: "2008-07-18",
      vote_average: 9.0,
      overview: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
      poster_path: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
      original_language: "en"
    },
    {
      id: 7,
      title: "Ponniyin Selvan: Part I",
      release_date: "2022-09-30",
      vote_average: 7.4,
      overview: "Vandiyathevan sets out to cross the Chola land to deliver a message from the Crown Prince Aditha Karikalan. Meanwhile, Kundavai attempts to establish political peace as vassals and petty chieftains plot against the throne.",
      poster_path: "https://image.tmdb.org/t/p/w500/1X6hUPFp29Qx2yD4iGfOibpX7sD.jpg",
      original_language: "ta"
    },
    {
      id: 8,
      title: "Avatar: The Way of Water",
      release_date: "2022-12-14",
      vote_average: 7.6,
      overview: "Set more than a decade after the events of the first film, learn the story of the Sully family (Jake, Neytiri, and their kids), the trouble that follows them, the lengths they go to keep each other safe, the battles they fight to stay alive, and the tragedies they endure.",
      poster_path: "https://image.tmdb.org/t/p/w500/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg",
      original_language: "en"
    },
    {
      id: 3,
      title: "Interstellar",
      release_date: "2014-11-05",
      vote_average: 8.6,
      overview: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
      poster_path: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
      original_language: "en"
    },
    {
      id: 4,
      title: "Parasite",
      release_date: "2019-05-30",
      vote_average: 8.5,
      overview: "All unemployed, Ki-taek's family takes peculiar interest in the wealthy and glamorous Parks for their livelihood until they get entangled in an unexpected incident.",
      poster_path: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
      original_language: "ko"
    }
  ];
}
