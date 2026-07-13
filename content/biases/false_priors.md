---
title: "False priors"
bias_id: "false_priors"
category: "Related Concepts"
subcategory: "Probability"
domain_tags: "statistics; probability; reasoning"
short_definition: "Making judgments based on incorrect or irrelevant prior probability information."
wiki_url: "https://en.wikipedia.org/wiki/Prior_probability"
source_url: "https://en.wikipedia.org/wiki/Prior_probability"
source_name: "Wikipedia"
generator_model: "qwen3.6:35b-a3b"
generated_at: "2026-07-13T01:46:26.859739+00:00"
review_status: "ai-generated-unreviewed"
---

## Definition

In Bayesian statistics and cognitive modeling, a prior probability distribution represents the assumed likelihood of an uncertain quantity before new evidence is taken into account. While the term "false priors" is not a standard technical label in formal statistical literature, it colloquially refers to situations where the initial assumptions (priors) are incorrect, irrelevant, or overly rigid, leading to judgments that do not adequately reflect reality even after new data is introduced. A prior can be informative, expressing specific knowledge; weakly informative, steering analysis without constraining it excessively; or uninformative, expressing vague general information. The concept of a "false" prior typically arises when the initial distribution fails to account for the true state of the world or when it is so strong that it dominates subsequent evidence, preventing accurate updating.

## How it works

Bayesian inference operates by combining prior beliefs with new data (likelihood) to produce a posterior probability distribution. This process is governed by Bayes' rule. The nature of the prior significantly influences the outcome:

1.  **Informative Priors:** These express definite information, such as using yesterday’s temperature to predict tomorrow’s. If this prior is accurate, it improves prediction. If it is based on flawed assumptions (a "false" prior), it introduces bias.
2.  **Strong Priors:** A strong prior is a type of informative prior where the initial assumption dominates the data. In such cases, the posterior distribution remains little changed from the prior, even in the face of contradictory evidence. This rigidity can result in persistent errors if the initial belief was incorrect.
3.  **Weakly Informative Priors:** These provide partial information to regularize analysis, keeping estimates within reasonable bounds without preventing extreme values if the data supports them. They are less likely to produce "false" conclusions because they allow the data to have a stronger influence.
4.  **Uninformative Priors:** Also known as flat or diffuse priors, these express minimal information, often using the principle of indifference (assigning equal probability to all possibilities). While intended to be neutral, they can still lead to misleading results if the underlying assumptions about symmetry or scale are inappropriate for the specific context.

The choice of prior is not merely mechanical; it reflects subjective judgments, past experiments, or objective principles like maximum entropy. When a prior is "false," it usually means the chosen distribution does not align with the actual probability structure of the phenomenon being studied, or it is applied in a context where its assumptions (e.g., independence, symmetry) are violated.

## Evidence and limitations

The concept of priors is well-documented in Bayesian statistics, but the specific label "false priors" is informal. Research highlights several mechanisms by which incorrect priors lead to erroneous conclusions:

*   **Dominance of Strong Priors:** Studies in statistical theory note that strong priors can render new data nearly irrelevant. If a prior assigns near-zero probability to a possible outcome, no amount of standard evidence will significantly shift the posterior toward that outcome unless the evidence is overwhelming. This creates a form of confirmation bias where initial errors are perpetuated.
*   **Subjectivity vs. Objectivity:** There is ongoing philosophical debate between "objective Bayesians," who believe priors can be derived logically (e.g., via maximum entropy), and "subjective Bayesians," who view priors as personal judgments. The limitation here is that subjective priors are inherently prone to error if the expert’s initial assessment is flawed or biased.
*   **Scale Invariance Issues:** A significant limitation in constructing "neutral" priors is the choice of measurement scale. For example, a uniform prior for speed is not equivalent to a uniform prior for time (the reciprocal). If the wrong scale is chosen, the prior may inadvertently favor certain outcomes, acting as a false constraint on the analysis.
*   **Improper Priors:** Some uninformative priors are "improper," meaning they do not integrate to one (e.g., a uniform distribution over an infinite line). While these can yield proper posteriors under certain conditions, they carry risks of misinterpretation and may lead to undefined results if the data is insufficient.

Evidence suggests that the impact of a prior diminishes as sample size increases, provided the prior allows for the possibility of the true outcome (i.e., it has non-zero support). However, in small-sample scenarios or when priors are extremely strong, the initial assumption remains the primary driver of the conclusion.

## Examples

While "false priors" is not a formal category, several statistical examples illustrate how incorrect or inappropriate priors lead to flawed inference:

1.  **The Three Cups Problem:** If one assumes a ball is under one of three cups (A, B, C) with equal probability (1/3 each), this is a valid uninformative prior due to symmetry. However, if one incorrectly assumes the ball is twice as likely to be under Cup A due to no evidence, this "false" informative prior will skew all subsequent updates, even if data suggests the ball is elsewhere.
2.  **Temperature Prediction:** Using a normal distribution centered on today’s temperature with a small variance to predict tomorrow’s weather is a strong prior. If a sudden cold front arrives, a weakly informative prior would allow the posterior to shift rapidly toward the new reality. A false or overly strong prior would resist this change, maintaining an inaccurate forecast.
3.  **Chemical Dissolution:** Jaynes discussed using the Haldane prior for a chemical that either always dissolves or never does. This prior assigns infinite weight to the extremes (p=0 and p=1). If the chemical actually has a moderate probability of dissolving, this improper prior is "false" in its representation of uncertainty, leading to extreme posterior estimates that do not reflect the nuanced reality until significant contradictory data is accumulated.
4.  **Coordinate Systems:** In physics, assuming a constant prior for position is appropriate due to translation invariance. However, applying a uniform prior to a parameter that is naturally logarithmic (like magnitude) without transformation creates a false prior that biases results toward smaller values.

## How to reduce its influence

To mitigate the effects of incorrect or overly influential priors:

1.  **Use Weakly Informative Priors:** Instead of strong assumptions, use priors that constrain parameters to reasonable ranges without dominating the data. This allows the evidence to drive the conclusion while preventing nonsensical estimates.
2.  **Sensitivity Analysis:** Test how different plausible priors affect the posterior. If the conclusion changes drastically with minor shifts in the prior, the result is unreliable and likely driven by a "false" or arbitrary assumption rather than the data.
3.  **Objective Prior Construction:** Use principles like maximum entropy or reference priors (which maximize expected information gain) to minimize subjective bias. These methods aim to find the least informative prior consistent with known constraints.
4.  **Increase Sample Size:** As more data is collected, the influence of the prior diminishes. However, this only works if the prior does not assign zero probability to the true outcome.
5.  **Check Scale Invariance:** Ensure that the prior is appropriate for the measurement scale. Use transformations (e.g., log-odds) or invariant priors (like Jeffreys priors) to avoid biases introduced by arbitrary units of measurement.

## References

- [Source 1: Wikipedia](https://en.wikipedia.org/wiki/Prior_probability)
