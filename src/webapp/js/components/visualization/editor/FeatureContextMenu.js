const ConstraintType = require('../../../../../lib/glencoe-lib').ConstraintType;

const ContextMenu = require('../../overlays/ContextMenu');
const Menu = require('../../overlays/Menu');
const MenuItem = require('../../overlays/MenuItem');

class FeatureContextMenu extends ContextMenu {
  constructor (visualizationGroup) {
    super('featureContextMenu', visualizationGroup.getElement());

    this.visualizationGroup = visualizationGroup;
  }

  onShowContextMenu (x, y, event) {
    const clickedFeature = this.visualizationGroup.getVisualization().getFeature(event.target);
    if (clickedFeature) {
      const featureModel = this.visualizationGroup.getVisualization().getModel();

      if (featureModel.isLocked()) {
        return false;
      }

      this.removeItems();

      new MenuItem(this, t('Edit_name', { name: clickedFeature.getName() }), 'edit', () => {
        this.visualizationGroup.showEditFeatureForm(clickedFeature, x, y);
      });

      if (clickedFeature !== featureModel.getRoot()) {
        this.addItem(new MenuItem(this, t('Remove_name', { name: clickedFeature.getName() }), 'delete', () => {
          featureModel.removeFeature(clickedFeature);
        }));
      }

      this.addSeparator();

      new MenuItem(this, t('AddChildFeature'), 'add', () => {
        this.visualizationGroup.showCreateFeatureForm(clickedFeature, x, y);
      });

      if (featureModel.getFeatures().size > 1) {
        this.addSeparator();

        new MenuItem(this, t('AddMutualExclusion'), 'add', () => {
          this.visualizationGroup.showCreateConstraintForm(featureModel, ConstraintType.EXCLUSION, clickedFeature, null, x, y);
        });

        new MenuItem(this, t('AddRequirement'), 'add', () => {
          this.visualizationGroup.showCreateConstraintForm(featureModel, ConstraintType.IMPLICATION, clickedFeature, null, x, y);
        });

        new MenuItem(this, t('AddAdvancedConstraint'), 'add', () => {
          this.visualizationGroup.showCreateConstraintForm(featureModel, ConstraintType.ADVANCED);
        });
      }

      const constraints = featureModel.getConstraints(clickedFeature);
      if (constraints.length > 0) {
        const editConstraintSubMenu = new Menu(`editConstraint-${clickedFeature.getId()}`);
        const deleteConstraintSubMenu = new Menu(`deleteConstraint-${clickedFeature.getId()}`);

        for (const constraint of constraints) {
          new MenuItem(editConstraintSubMenu, t('Edit_name', { name: constraint.toString() }), 'edit', () => {
            this.visualizationGroup.showEditConstraintForm(featureModel, constraint, x, y);
          });

          new MenuItem(deleteConstraintSubMenu, t('Remove_name', { name: constraint.toString() }), 'delete', () => {
            featureModel.removeConstraint(constraint);
            this.hide();
          });
        }

        new MenuItem(this, t('EditConstraint'), 'edit', editConstraintSubMenu);
        new MenuItem(this, t('RemoveConstraint'), 'delete', deleteConstraintSubMenu);
      }
    }

    return clickedFeature;
  }
}

module.exports = FeatureContextMenu;
