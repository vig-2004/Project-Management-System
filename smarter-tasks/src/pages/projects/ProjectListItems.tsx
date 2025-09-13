import React, { useState } from "react";
import { useProjectsState, useProjectsDispatch } from "../../context/projects/context";
import { Link } from "react-router-dom";
import { useTranslate } from "../../context/translate";
import { deleteProject } from "../../context/projects/actions";
import { TrashIcon } from "@heroicons/react/24/outline";

export default function ProjectListItems() {
  const {t} = useTranslate();
  let state: any = useProjectsState();
  const dispatch = useProjectsDispatch();
  const { projects, isLoading, isError, errorMessage } = state;
  const [deletingProjectId, setDeletingProjectId] = useState<number | null>(null);
  console.log(projects);

  const handleDeleteProject = async (projectId: number, projectName: string) => {
    if (window.confirm(`Are you sure you want to delete the project "${projectName}"? This action cannot be undone.`)) {
      setDeletingProjectId(projectId);
      const result = await deleteProject(dispatch, projectId);
      setDeletingProjectId(null);
      
      if (!result.ok) {
        const errorMessage = result.error || "Unknown error occurred";
        alert(`Failed to delete project: ${errorMessage}`);
        console.error("Delete project error:", result.error);
      } else if (result.warning) {
        // Show warning but don't treat as error
        console.warn("Delete project warning:", result.warning);
        alert(`Project deleted successfully! Note: ${result.warning}`);
      }
    }
  };

  if (projects.length === 0 && isLoading) {
    return <span>{t('Loading')}...</span>;
  }

  if (isError) {
    return <span>{errorMessage}</span>;
  }

  return (
    <>
      {projects.map((project: any) => (
        <div
          key={project.id}
          className="relative group block p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-100 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700"
        >
          <Link to={`${project.id}`} className="block">
            <h5 className="mb-2 text-xl font-medium tracking-tight text-gray-900 dark:text-white pr-8">
              {project.name}
            </h5>
          </Link>
          
          {/* Delete button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleDeleteProject(project.id, project.name);
            }}
            disabled={deletingProjectId === project.id}
            className="absolute top-4 right-4 p-1 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Delete project"
          >
            <TrashIcon className="h-5 w-5" />
          </button>
          
          {deletingProjectId === project.id && (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 dark:bg-gray-800 dark:bg-opacity-75 rounded-lg">
              <div className="text-sm text-gray-600 dark:text-gray-300">Deleting...</div>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
