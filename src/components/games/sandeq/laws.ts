import { fromPairs, map, zip } from "lodash-es";
import { match } from "ts-pattern";
import { add, addInverse, lessOrEqual, less, multiply, multiplyInverse, oneOf, same, zeroOf } from "./numbers";
import { parseElement, showElement, showRaw, type SystemElement, type System } from "./number-system";
import { createOrderLaws, base } from "./order-law";
import { CutData, LawKey, Outcome, SLOT_KEYS } from "./law-keys";

const parseCutElement = (fractionText: string | undefined) => parseElement(fractionText ?? "0");

type UnfairWhy = "zero" | "class";

export function judge(system: System, law: LawKey, els: SystemElement[], cut: CutData = {}): Outcome {
  const [firstElement, secondElement, thirdElement] = els;
  const show = (element: SystemElement) => showElement(system, element);
  const showRawElement = (element: SystemElement) => showRaw(system, element);
  const values: Record<string, string> = fromPairs(zip(SLOT_KEYS[law], map(els, showRawElement)));
  const zero = zeroOf(system);
  const { equal, ordered, inverse } = createOrderLaws({ system, values, show, firstElement });
  const unfair = (why: UnfairWhy): Outcome => ({ ...base, status: "unfair", unfair: why, shownValues: values });
  const one = oneOf(system);
  const whenCommAdd = () => equal(add(system, firstElement, secondElement), add(system, secondElement, firstElement));
  const whenCommutativeMultiply = () =>
    equal(multiply(system, firstElement, secondElement), multiply(system, secondElement, firstElement));
  const whenAssociativeAdd = () =>
    equal(
      add(system, firstElement, add(system, secondElement, thirdElement)),
      add(system, add(system, firstElement, secondElement), thirdElement)
    );
  const whenAssociativeMultiply = () =>
    equal(
      multiply(system, firstElement, multiply(system, secondElement, thirdElement)),
      multiply(system, multiply(system, firstElement, secondElement), thirdElement)
    );
  const whenDistributive = () =>
    equal(
      multiply(system, firstElement, add(system, secondElement, thirdElement)),
      add(system, multiply(system, firstElement, secondElement), multiply(system, firstElement, thirdElement))
    );
  const whenIdAdd = () => equal(add(system, firstElement, zero), firstElement);
  const whenIdentityMultiply = () => (one ? equal(multiply(system, firstElement, one), firstElement) : unfair("zero"));
  const whenWellDefinedAdd = () =>
    same(system, firstElement, secondElement)
      ? equal(add(system, firstElement, thirdElement), add(system, secondElement, thirdElement))
      : unfair("class");
  const whenWellDefinedMultiply = () =>
    same(system, firstElement, secondElement)
      ? equal(multiply(system, firstElement, thirdElement), multiply(system, secondElement, thirdElement))
      : unfair("class");
  const whenOrderAdd = () =>
    ordered(
      lessOrEqual(system, firstElement, secondElement),
      add(system, firstElement, thirdElement),
      add(system, secondElement, thirdElement)
    );
  const whenOrderMultiply = () =>
    ordered(
      lessOrEqual(system, firstElement, secondElement) && lessOrEqual(system, zero, thirdElement),
      multiply(system, firstElement, thirdElement),
      multiply(system, secondElement, thirdElement)
    );
  const whenInverseAdd = () => inverse(addInverse(system, firstElement), false);
  const whenInverseMultiply = () =>
    same(system, firstElement, zero) ? unfair("zero") : inverse(multiplyInverse(system, firstElement), true);
  const whenNextSquareRoot = () => {
    const element = parseElement(cut.cutPoint ?? "0");
    const currentElement = multiply(system, firstElement, firstElement);
    const isPre = less(system, element, firstElement);
    const isPost = currentElement[0] < 2 * currentElement[1];
    return {
      ...base,
      status: isPre && isPost ? ("hit" as const) : ("miss" as const),
      isPre,
      isPost,
      shownValues: { ...values, p: show(element), lhs: show(currentElement) },
    };
  };
  const whenSegment = () => {
    const [element, x, beta] = map([cut.cutPoint, cut.x, cut.beta], parseCutElement);
    const sum = add(system, element, firstElement);
    const isPre = same(system, sum, x);
    const isPost = less(system, firstElement, beta);
    return {
      ...base,
      status: isPre && isPost ? ("hit" as const) : ("miss" as const),
      isPre,
      isPost,
      shownValues: { ...values, p: show(element), x: show(x), beta: show(beta), lhs: show(sum) },
    };
  };
  const whenTotalOrAnyOneOrAnyOrder = () => ({ ...base, status: "miss" as const, shownValues: values });
  return match(law)
    .with("commAdd", whenCommAdd)
    .with("commMul", whenCommutativeMultiply)
    .with("assocAdd", whenAssociativeAdd)
    .with("assocMul", whenAssociativeMultiply)
    .with("dist", whenDistributive)
    .with("idAdd", whenIdAdd)
    .with("idMul", whenIdentityMultiply)
    .with("wdAdd", whenWellDefinedAdd)
    .with("wdMul", whenWellDefinedMultiply)
    .with("ordAdd", whenOrderAdd)
    .with("ordMul", whenOrderMultiply)
    .with("invAdd", whenInverseAdd)
    .with("invMul", whenInverseMultiply)
    .with("sqrtNext", whenNextSquareRoot)
    .with("segment", whenSegment)
    .with("total", "anyOne", "anyOrder", "noMax", "sumMax", whenTotalOrAnyOneOrAnyOrder)
    .exhaustive();
}
