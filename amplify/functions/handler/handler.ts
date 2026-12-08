import { env } from "$amplify/env/wx";

type UrlEvent = { body?: string; isBase64Encoded?: boolean };

const reply = (statusCode: number, body: Record<string, unknown>) => ({
  statusCode,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

async function regular(city: string) {
  if (!city || city.length > 100) {
    return reply(400, { error: "Please enter a city name" });
  }
  const url =
    `https://api.openweathermap.org/data/2.5/weather` +
    `?q=${encodeURIComponent(city)}&units=metric&appid=${env.OPEN_WX_API_KEY}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (res.status === 404) {
    return reply(404, {
      error: `No city by the name '${city}' was found. Please check and try again!`,
    });
  }
  if (!res.ok) throw new Error(`OpenWeatherMap ${res.status}`);
  const data = await res.json();
  if (!data.main) {
    return reply(404, { error: `No weather found for '${city}'.` });
  }
  return reply(200, {
    weather: `The current weather in ${data.name} is ${data.main.temp} degrees Celsius with ${data.weather[0].description}.`,
  });
}

async function aviation(type: "METAR" | "TAF", query: string) {
  const code = query.toUpperCase();
  if (!/^[A-Z]{4}$/.test(code)) {
    return reply(400, { error: "Enter a 4-letter ICAO station code, e.g. KJFK" });
  }
  const res = await fetch(`https://api.checkwx.com/${type.toLowerCase()}/${code}`, {
    headers: { "X-API-Key": env.AV_WX_API_KEY },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`CheckWX ${res.status}`);
  const data = await res.json();
  const report = data.data?.[0];
  if (!report) return reply(404, { error: `No ${type} found for '${code}'.` });
  return reply(200, { weather: String(report) });
}

export const handler = async (event: UrlEvent) => {
  let input: { wxType?: string; query?: string };
  try {
    const raw = event.isBase64Encoded
      ? Buffer.from(event.body ?? "", "base64").toString("utf8")
      : event.body ?? "";
    input = JSON.parse(raw);
  } catch {
    return reply(400, { error: "Invalid request" });
  }

  const query = (input.query ?? "").trim();
  try {
    if (input.wxType === "Regular") return await regular(query);
    if (input.wxType === "METAR" || input.wxType === "TAF") {
      return await aviation(input.wxType, query);
    }
    return reply(400, { error: "Unknown weather type" });
  } catch (err) {
    console.error(err);
    return reply(502, { error: "Error, please try again" });
  }
};