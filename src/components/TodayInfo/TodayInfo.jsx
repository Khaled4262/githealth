/**
 * TodayInfo — today's date and the current weather, shown in the today bar
 * (web app and extension popup).
 *
 * Weather appears only once a city is set in Settings; until then a short
 * hint says where to set it. Nothing is fetched without a city.
 *
 * @param {Object} props
 * @param {Date} props.today
 * @param {ReturnType<typeof import('../../utils/preferences.js').defaultPreferences>} props.preferences
 * @param {boolean} [props.compact]  Shorter date for narrow places like the popup.
 * @param {() => void} [props.onSetCity]  If given, the no-city hint becomes a button that calls it
 *   (the popup uses it to open the full tracker's Settings).
 */
import { useWeather } from '../../hooks/useWeather.js';
import { toDateKey } from '../../utils/date.js';
import { describeWeather, formatTemperature } from '../../utils/weather.js';
import {
  CloudIcon,
  FogIcon,
  MoonIcon,
  PartlyCloudyIcon,
  RainIcon,
  SnowIcon,
  StormIcon,
  SunIcon,
} from '../Icons/Icons.jsx';
import './TodayInfo.css';

const WEATHER_ICONS = {
  partly: PartlyCloudyIcon,
  cloud: CloudIcon,
  fog: FogIcon,
  rain: RainIcon,
  snow: SnowIcon,
  storm: StormIcon,
};

function WeatherIcon({ icon, isDay }) {
  const Icon = icon === 'clear' ? (isDay ? SunIcon : MoonIcon) : WEATHER_ICONS[icon];
  return <Icon width={18} height={18} className="today-info__icon" />;
}

export default function TodayInfo({ today, preferences, compact = false, onSetCity }) {
  const { city, temperatureUnit } = preferences;
  const { reading: weather, failed } = useWeather(city);
  const conditions = weather ? describeWeather(weather.code) : null;

  const date = today.toLocaleDateString(undefined, {
    weekday: compact ? 'short' : 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className={`today-info${compact ? ' today-info--compact' : ''}`}>
      <p className="today-info__date">
        <time dateTime={toDateKey(today)}>{date}</time>
      </p>
      {city && weather ? (
        <p className="today-info__weather" title={`${conditions.label} in ${city.name}`}>
          <WeatherIcon icon={conditions.icon} isDay={weather.isDay} />
          <span className="today-info__temperature">
            {formatTemperature(weather.temperatureC, temperatureUnit)}
          </span>
          <span className="today-info__place">
            {conditions.label} · {city.name}
          </span>
        </p>
      ) : !city && onSetCity ? (
        <button type="button" className="today-info__set-city" onClick={onSetCity}>
          Set your city for the weather
        </button>
      ) : (
        <p className="today-info__weather today-info__weather--empty">
          {!city
            ? 'Set your city in Settings for the weather'
            : failed
              ? city.name + ' · Weather unavailable'
              : city.name + ' · Loading…'}
        </p>
      )}
    </div>
  );
}
