const fs = require('fs');

const envContent = fs.readFileSync('.env.local', 'utf8');
const serpLine = envContent.split('\n').find(line => line.startsWith('SERPAPI_API_KEY='));
const apiKey = serpLine ? serpLine.split('=')[1].trim() : '';

console.log('SERPAPI_API_KEY:', apiKey ? `${apiKey.substring(0, 5)}...` : 'not found');

async function test() {
  const origin = 'MAA';
  const destination = 'NRT';
  const departureDate = '2026-06-01';
  const returnDate = '2026-06-05';
  const travelerCount = 1;
  
  const url = `https://serpapi.com/search.json?engine=google_flights&departure_id=${origin}&arrival_id=${destination}&outbound_date=${departureDate}&return_date=${returnDate}&adults=${travelerCount}&currency=USD&api_key=${apiKey}`;
  
  console.log('Fetching flights URL:', url);
  const response = await fetch(url);
  const data = await response.json();
  
  console.log('Keys in SerpAPI response:', Object.keys(data));
  if (data.error) {
    console.error('SerpAPI error:', data.error);
    return;
  }
  
  const best = data.best_flights || [];
  const other = data.other_flights || [];
  console.log(`Found ${best.length} best flights and ${other.length} other flights.`);
  
  if (best.length > 0) {
    console.log('Sample best flight:', JSON.stringify(best[0], null, 2));
  } else if (other.length > 0) {
    console.log('Sample other flight:', JSON.stringify(other[0], null, 2));
  }
}

test().catch(console.error);
