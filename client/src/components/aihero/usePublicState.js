import { useEffect, useState } from "react";
import api from "../../services/api.js";

const usePublicStats = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/public/stats")
      .then(({ data }) => {
        if (!cancelled) setStats(data);
      })
      .catch(() => {}); // the hero still renders if stats fail
    return () => {
      cancelled = true;
    };
  }, []);

  return stats;
};

export default usePublicStats;
