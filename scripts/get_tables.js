
async function fetchTables() {
  const url = 'https://axdkwoxxwrvtnrksouql.supabase.co/rest/v1/?apikey=sb_publishable_Qg4wKsCeZ6OhwI02uIfUMA_LcQl0BUz';
  try {
    const response = await fetch(url, {
      headers: {
        'apikey': 'sb_publishable_Qg4wKsCeZ6OhwI02uIfUMA_LcQl0BUz',
        'Authorization': 'Bearer sb_publishable_Qg4wKsCeZ6OhwI02uIfUMA_LcQl0BUz'
      }
    });
    const data = await response.json();
    if (data.paths) {
      const tables = new Set();
      for (const path of Object.keys(data.paths)) {
        if (path !== '/') {
          const tableName = path.split('/')[1].split('?')[0];
          tables.add(tableName);
        }
      }
      console.log(JSON.stringify(Array.from(tables), null, 2));
    } else {
      console.log("No paths found, data was:", data);
    }
  } catch (error) {
    console.error('Error fetching tables:', error);
  }
}

fetchTables();