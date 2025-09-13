import { API_ENDPOINT } from "../../config/constants";

export const fetchProjects = async (dispatch: any) => {
  const token = localStorage.getItem("authToken") ?? "";

  try {
    dispatch({ type: "FETCH_PROJECTS_REQUEST" });
    const response = await fetch(`${API_ENDPOINT}/projects`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await response.json();
    dispatch({ type: "FETCH_PROJECTS_SUCCESS", payload: data });
  } catch (error) {
    console.log("Error fetching projects:", error);
    dispatch({
      type: "FETCH_PROJECTS_FAILURE",
      payload: "Unable to load projects",
    });
  }
};

// Here, first I'll define a new async function called `addProject`.
// Then I'll add `dispatch` as first argument, as we need this to dispatch action
// objects to our projects reducer. The second argument is `args`, where we'll pass
// the new project data.
export const addProject = async (dispatch: any, args: any) => {
  try {
    const token = localStorage.getItem("authToken") ?? "";
    const response = await fetch(`${API_ENDPOINT}/projects`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },

      // Next, I'll pass the `args` here
      body: JSON.stringify(args),
    });
    if (!response.ok) {
      throw new Error("Failed to create project");
    }
    const data = await response.json();
    if (data.errors && data.errors.length > 0) {
      return { ok: false, error: data.errors[0].message };
    }

    // And if everything goes well with the API call, we will dispatch an action,
    // with `type` set to `ADD_PROJECT_SUCCESS` and in `payload` we will send the
    // new project `data`.
    dispatch({ type: "ADD_PROJECT_SUCCESS", payload: data });

    // Next, I'll return a status called "ok", with value `true`
    // as everything went well.
    return { ok: true };
  } catch (error) {
    console.error("Operation failed:", error);
    // Dialogue 5: And for error I'll return status called "ok", with value `false`.
    return { ok: false, error };
  }
};

// Delete project function
export const deleteProject = async (dispatch: any, projectId: number) => {
  try {
    const token = localStorage.getItem("authToken") ?? "";
    const url = `${API_ENDPOINT}/projects/${projectId}`;
    
    console.log("Attempting to delete project:", projectId);
    console.log("API URL:", url);
    console.log("Token:", token ? "Present" : "Missing");
    
    // Check if API_ENDPOINT is defined
    if (!API_ENDPOINT) {
      console.warn("API_ENDPOINT is not defined. Removing project locally only.");
      dispatch({ type: "DELETE_PROJECT_SUCCESS", payload: projectId });
      return { ok: true, warning: "Project removed locally (API not configured)" };
    }
    
    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    
    console.log("Delete response status:", response.status);
    console.log("Delete response ok:", response.ok);
    
    if (!response.ok) {
      const errorText = await response.text();
      console.error("Delete failed with status:", response.status);
      console.error("Error response:", errorText);
      
      // If it's a 404 or 405, the endpoint might not exist
      if (response.status === 404 || response.status === 405) {
        console.warn("Delete endpoint not found. Removing project locally only.");
        dispatch({ type: "DELETE_PROJECT_SUCCESS", payload: projectId });
        return { ok: true, warning: "Project removed locally (delete endpoint not available)" };
      }
      
      throw new Error(`Failed to delete project: ${response.status} - ${errorText}`);
    }
    
    // Dispatch success action to remove project from state
    dispatch({ type: "DELETE_PROJECT_SUCCESS", payload: projectId });
    
    return { ok: true };
  } catch (error) {
    console.error("Failed to delete project:", error);
    
    // If it's a network error or the API is not available, remove locally
    if (error.message.includes("Failed to fetch") || error.message.includes("NetworkError")) {
      console.warn("Network error. Removing project locally only.");
      dispatch({ type: "DELETE_PROJECT_SUCCESS", payload: projectId });
      return { ok: true, warning: "Project removed locally (network error)" };
    }
    
    return { ok: false, error: error.message || error };
  }
};
