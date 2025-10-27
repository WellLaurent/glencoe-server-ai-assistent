const BinaryTerm = require('./term/BinaryTerm');
const ConstraintType = require('./ConstraintType');
const ExcludesTerm = require('./term/ExcludesTerm');
const FeatureTerm = require('./term/FeatureTerm');
const ImpliesTerm = require('./term/ImpliesTerm');
const TermContainer = require('./term/TermContainer');

class Constraint extends TermContainer {
  getType () {
    if (this.isExcludesConstraint()) {
      return ConstraintType.EXCLUSION;
    } else if (this.isImpliesConstraint()) {
      return ConstraintType.IMPLICATION;
    } else {
      return ConstraintType.ADVANCED;
    }
  }

  isInvalidSimpleConstraint () {
    return this.isSimpleConstraint() && this.term.getLeftOperand().getFeature() === this.term.getRightOperand().getFeature();
  }

  isSimpleConstraint () {
    return this.isExcludesConstraint() || this.isImpliesConstraint();
  }

  isExcludesConstraint () {
    return this.term instanceof ExcludesTerm && this._hasTwoFeatureTermOperands();
  }

  isImpliesConstraint () {
    return this.term instanceof ImpliesTerm && this._hasTwoFeatureTermOperands();
  }

  _hasTwoFeatureTermOperands () {
    if (!(this.term instanceof BinaryTerm)) {
      throw new TypeError("Term must be of type 'BinaryTerm'");
    }

    const leftTerm = this.term.getLeftOperand();
    const rightTerm = this.term.getRightOperand();

    return leftTerm && leftTerm instanceof FeatureTerm && leftTerm.getFeature() && rightTerm && rightTerm instanceof FeatureTerm && rightTerm.getFeature();
  }

  getFeatures () {
    return Constraint.collectFeaturesInTerm(this.getTerm());
  }

  toString (options = null) {
    return this.isSimpleConstraint() ? `${this.getTerm().getLeftOperand().getFeature().getDistinctName()} ${this.getTerm() instanceof ExcludesTerm ? Constraint.EXCLUDES_SIGN : Constraint.IMPLIES_SIGN} ${this.getTerm().getRightOperand().getFeature().getDistinctName()}` : super.toString(options);
  }
}

Constraint.EXCLUDES_SIGN = '↔';
Constraint.IMPLIES_SIGN = '→';

module.exports = Constraint;
