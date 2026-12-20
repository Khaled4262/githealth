/**
 * WeatherSection — pick the city whose weather shows in the today bar, and °C or °F.
 *
 * Type a city and press Find; pick one of the matches. Only the typed text and
 * then the chosen city's coordinates are ever sent (to Open-Meteo). Remove the
 * city to stop all weather requests.
 *
 * @param {Object} props
 * @param {ReturnType<typeof import('../../utils/preferences.js').defaultPreferences>} props.preferences
 * @param {(changes: object) => void} props.onChange
 */
import { useEffect, useId, useRef, useState } from 'react';
import SegmentedControl from '../SegmentedControl/SegmentedControl.jsx';
import { CloseIcon, MapPinIcon } from '../Icons/Icons.jsx';
import { clearCachedWeather, searchCities } from '../../utils/weather.js';

const UNIT_OPTIONS = [
  { value: 'c', label: '°C' },
  { value: 'f', label: '°F' },
];

const describeCity = (city) => [city.name, city.region, city.country].filter(Boolean).join(', ');

export default function WeatherSection({ preferences, onChange }) {
  const inputId = useId();
  const controllerRef = useRef(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null); // null = not searched yet
  const [status, setStatus] = useState(null); // { text, isError } | null
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => () => controllerRef.current?.abort(), []);

  async function handleSearch(event) {
    event.preventDefault();
    if (query.trim().length < 2) {
      setStatus({ text: 'Type at least 2 letters.', isError: true });
      return;
    }
    controllerRef.current?.abort();
    controllerRef.current = new AbortController();
    setIsSearching(true);
    setStatus(null);
    try {
      const found = await searchCities(query, controllerRef.current.signal);
      setResults(found);
      if (found.length === 0) setStatus({ text: 'No city found with that name.', isError: true });
    } catch (error) {
      if (error.name !== 'AbortError') {
        setStatus({ text: "Couldn't reach the weather service. Check your connection.", isError: true });
      }
    } finally {
      setIsSearching(false);
    }
  }

  function chooseCity(city) {
    clearCachedWeather();
    onChange({ city });
    setResults(null);
    setQuery('');
    setStatus({ text: `Weather set to ${city.name}.`, isError: false });
  }

  function removeCity() {
    clearCachedWeather();
    onChange({ city: null });
    setStatus({ text: 'Weather turned off.', isError: false });
  }

  return (
    <section className="settings-menu__section">
      <h3 className="settings-menu__label">Weather</h3>
      <p className="settings-menu__description">
        Shown in the today bar. Only the city you pick is sent to Open-Meteo, a free weather service.
      </p>

      {preferences.city && (
        <div className="weather-settings__current">
          <MapPinIcon />
          <span className="weather-settings__city">{describeCity(preferences.city)}</span>
          <button
            type="button"
            className="weather-settings__remove"
            aria-label="Remove city and turn weather off"
            title="Remove"
            onClick={removeCity}
          >
            <CloseIcon width={14} height={14} />
          </button>
        </div>
      )}

      <form className="weather-settings__search" onSubmit={handleSearch} role="search">
        <label htmlFor={inputId} className="visually-hidden">
          City
        </label>
        <input
          id={inputId}
          className="weather-settings__input"
          type="search"
          placeholder={preferences.city ? 'Change city' : 'Your city'}
          maxLength={80}
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="submit" className="button" disabled={isSearching}>
          {isSearching ? 'Finding…' : 'Find'}
        </button>
      </form>

      {results?.length > 0 && (
        <ul className="weather-settings__results" aria-label="Matching cities">
          {results.map((city) => (
            <li key={`${city.latitude},${city.longitude}`}>
              <button type="button" className="weather-settings__result" onClick={() => chooseCity(city)}>
                {describeCity(city)}
              </button>
            </li>
          ))}
        </ul>
      )}

      {status && (
        <p
          className={`settings-menu__status${status.isError ? ' settings-menu__status--error' : ''}`}
          role={status.isError ? 'alert' : 'status'}
        >
          {status.text}
        </p>
      )}

      <div className="settings-menu__row">
        <span className="settings-menu__field-label">Temperature</span>
        <SegmentedControl
          label="Temperature unit"
          options={UNIT_OPTIONS}
          value={preferences.temperatureUnit}
          onChange={(temperatureUnit) => onChange({ temperatureUnit })}
        />
      </div>
    </section>
  );
}
