import React, { useEffect, useState } from "react";
import axios from "axios";
import API_BASE_URL from "../config";

const UserContext = React.createContext({
  user: null,
  isLoadingUser: true,
});

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  useEffect(() => {
    const hash = window.location.hash || "";
    if (hash.startsWith("#token=")) {
      const tokenFromUrl = decodeURIComponent(hash.replace("#token=", ""));
      if (tokenFromUrl) {
        localStorage.setItem("token", tokenFromUrl);
      }
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }

    const fetchUser = async () => {
      try {
        const storedToken = localStorage.getItem("token");
        const headers = storedToken ? { Authorization: `Bearer ${storedToken}` } : {};
        const { data } = await axios.post(
          `${API_BASE_URL}/`,
          {},
          { withCredentials: true, headers }
        );

        if (data.status && data.user) {
          setUser(data.user);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setIsLoadingUser(false);
      }
    };

    fetchUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, isLoadingUser }}>
      {children}
    </UserContext.Provider>
  );
};

export default UserContext;