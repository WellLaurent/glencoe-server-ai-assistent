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

      MenuItem.create(this, t('Edit_name', { name: clickedFeature.getName() }), 'edit', () => {
        this.visualizationGroup.showEditFeatureForm(clickedFeature, x, y);
      });

      if (clickedFeature !== featureModel.getRoot()) {
        this.addItem(MenuItem.create(this, t('Remove_name', { name: clickedFeature.getName() }), 'delete', () => {
          featureModel.removeFeature(clickedFeature);
        }));
      }

      this.addSeparator();

      MenuItem.create(this, t('AddChildFeature'), 'add', () => {
        this.visualizationGroup.showCreateFeatureForm(clickedFeature, x, y);
      });

      if (featureModel.getFeatures().size > 1) {
        this.addSeparator();

        MenuItem.create(this, t('AddMutualExclusion'), 'add', () => {
          this.visualizationGroup.showCreateConstraintForm(featureModel, ConstraintType.EXCLUSION, clickedFeature, null, x, y);
        });

        MenuItem.create(this, t('AddRequirement'), 'add', () => {
          this.visualizationGroup.showCreateConstraintForm(featureModel, ConstraintType.IMPLICATION, clickedFeature, null, x, y);
        });

        MenuItem.create(this, t('AddAdvancedConstraint'), 'add', () => {
          this.visualizationGroup.showCreateConstraintForm(featureModel, ConstraintType.ADVANCED);
        });
      }

      const constraints = featureModel.getConstraints(clickedFeature);
      if (constraints.length > 0) {
        const editConstraintSubMenu = new Menu(`editConstraint-${clickedFeature.getId()}`);
        const deleteConstraintSubMenu = new Menu(`deleteConstraint-${clickedFeature.getId()}`);

        for (const constraint of constraints) {
          MenuItem.create(editConstraintSubMenu, t('Edit_name', { name: constraint.toString() }), 'edit', () => {
            this.visualizationGroup.showEditConstraintForm(featureModel, constraint, x, y);
          });

          MenuItem.create(deleteConstraintSubMenu, t('Remove_name', { name: constraint.toString() }), 'delete', () => {
            featureModel.removeConstraint(constraint);
            this.hide();
          });
        }

        MenuItem.create(this, t('EditConstraint'), 'edit', editConstraintSubMenu);
        MenuItem.create(this, t('RemoveConstraint'), 'delete', deleteConstraintSubMenu);
      }
    }

    return clickedFeature;
  }
}

module.exports = FeatureContextMenu;
