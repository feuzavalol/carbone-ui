import type { UserDTO } from "../types/authTypes";
import { EmptyAnswer, type BaseAnswer } from "../types/request";
import { useFetch } from "./helper/useFetch";

function useUsers() {
  const path = "/users";
  const { data, loading, error } = useFetch<BaseAnswer<UserDTO[]>>(path, EmptyAnswer<[]>());

  return { users: data.success || [], loading, error}
};


export { useUsers }