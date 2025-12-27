import { useState, useEffect, useMemo } from 'react';

type Team = {
  id: number;
  name: string;
  email: string;
};

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function App() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const response = await fetch("http://localhost:3001/api/users");
        if (!response.ok) throw new Error("Ошибка при загрузке команд");
        const data: Team[] = await response.json();
        setTeams(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchTeams();
  }, []);

  const filteredTeams = useMemo(() => {
    if (!debouncedSearchTerm.trim()) return teams;

    const term = debouncedSearchTerm.toLowerCase();
    return teams.filter(
      team =>
        team.name.toLowerCase().includes(term) ||
        team.email.toLowerCase().includes(term)
    );
  }, [teams, debouncedSearchTerm]); 

  if (loading) {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-gray-600">Загрузка команд...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 max-w-2xl mx-auto bg-red-50 border border-red-200 rounded-lg">
        <h2 className="text-xl font-bold text-red-700 mb-2">Ошибка</h2>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center text-blue-800">
        🏐 Команды по волейболу
      </h1>

      <div className="mb-5">
        <label htmlFor="search" className="block mb-2 font-medium">
          Найти игрока:
        </label>
        <input
          id="search"
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-lg"
          placeholder="Введите имя или email игрока..."
        />
        <p className="text-sm text-gray-500 mt-1">
          Поиск: "{debouncedSearchTerm}" • Найдено: {filteredTeams.length} из {teams.length}
        </p>
      </div>

      {filteredTeams.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          {teams.length === 0
            ? "Нет команд. Добавьте первую!"
            : `Не найдено по запросу "${debouncedSearchTerm}"`}
        </p>
      ) : (
        <ul className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
          {filteredTeams.map((team) => (
            <li
              key={team.id}
              className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition"
            >
              <span className="font-semibold text-lg">{team.name}</span>
              <span className="text-gray-600 ml-2">— {team.email}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}