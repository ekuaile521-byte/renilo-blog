// app/api/weather/route.ts
// 免密钥版：使用 Open-Meteo（无需 API Key），返回与和风 V7 相同的结构，前端组件无需改动。
import { NextResponse } from 'next/server';

const CITY = { name: '西安市', lat: 34.34, lon: 108.94 };

// WMO 天气代码 -> 和风图标代码 + 中文描述
function mapCode(code: number, isDay: boolean): { icon: string; text: string } {
  if (code === 0) return { icon: isDay ? '100' : '150', text: '晴' };
  if (code <= 2) return { icon: isDay ? '101' : '151', text: '多云' };
  if (code === 3) return { icon: '104', text: '阴' };
  if (code === 45 || code === 48) return { icon: '501', text: '雾' };
  if (code >= 51 && code <= 57) return { icon: '309', text: '毛毛雨' };
  if (code >= 61 && code <= 67) return { icon: '305', text: '雨' };
  if (code >= 71 && code <= 77) return { icon: '400', text: '雪' };
  if (code >= 80 && code <= 82) return { icon: '300', text: '阵雨' };
  if (code >= 85 && code <= 86) return { icon: '407', text: '阵雪' };
  if (code >= 95) return { icon: '302', text: '雷阵雨' };
  return { icon: '104', text: '阴' };
}

export async function GET() {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${CITY.lat}&longitude=${CITY.lon}&current=temperature_2m,weather_code,is_day,wind_speed_10m&timezone=Asia%2FShanghai`;
    const res = await fetch(url, { next: { revalidate: 600 } });
    const data = await res.json();
    const c = data.current;
    const { icon, text } = mapCode(c.weather_code, c.is_day === 1);
    return NextResponse.json({
      code: '200',
      city: CITY.name,
      now: { temp: String(Math.round(c.temperature_2m)), text, icon, windSpeed: String(c.wind_speed_10m) },
    });
  } catch (err: any) {
    return NextResponse.json({ code: '500', message: err?.message || 'weather error' }, { status: 500 });
  }
}
