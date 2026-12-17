import { Rule, SchematicsException } from '@angular-devkit/schematics';
import { addRootProvider, updateWorkspace, WorkspaceDefinition } from '@schematics/angular/utility';

const packageName = '@openng/ngx-toastr';
const stylesheet = `node_modules/${packageName}/toastr.css`;

interface Options {
  project?: string;
}

export default function ngAdd(options: Options): Rule {
  return updateWorkspace(workspace => {
    const application = resolveApplication(workspace, options.project);
    const buildTarget = workspace.projects.get(application)?.targets.get('build');
    if (!buildTarget) {
      throw new SchematicsException(`Application "${application}" does not have a build target.`);
    }

    const buildOptions = (buildTarget.options ??= {});
    const styles = Array.isArray(buildOptions['styles']) ? buildOptions['styles'] : [];
    if (!styles.includes(stylesheet)) {
      buildOptions['styles'] = [...styles, stylesheet];
    }

    return addRootProvider(
      application,
      ({ code, external }) => code`${external('provideToastr', packageName)}()`,
    );
  });
}

function resolveApplication(workspace: WorkspaceDefinition, requested?: string): string {
  const applications = [...workspace.projects]
    .filter(([, project]) => project.extensions['projectType'] === 'application')
    .map(([name]) => name);

  if (requested === undefined) {
    if (applications.length !== 1) {
      throw new SchematicsException('Specify the application to set up with --project.');
    }
    return applications[0];
  }
  if (!applications.includes(requested)) {
    throw new SchematicsException(`Project "${requested}" is not an application.`);
  }
  return requested;
}
