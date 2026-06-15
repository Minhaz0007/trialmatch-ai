"""Check patient eligibility against trial criteria using Groq (Llama 3.3 70B)."""

import logging
import os
import time
from functools import lru_cache

from langchain_groq import ChatGroq
from langchain_core.messages import SystemMessage, HumanMessage

from backend.schemas.models import (
    PatientProfile,
    TrialCandidate,
    EligibilityResult,
    CriterionResult,
)

logger = logging.getLogger("trialmatch")

SYSTEM_PROMPT = """You are an expert clinical research coordinator. Evaluate whether a patient \
meets the eligibility criteria for a clinical trial. Be precise and conservative.

Rules:
- Mark ELIGIBLE only if a criterion is clearly and unambiguously met.
- Mark UNCERTAIN if information is missing, ambiguous, or not provided.
- Mark EXCLUDED if ANY single exclusion criterion is clearly met.

For EACH criterion identified, provide:
- The criterion text (verbatim or paraphrased)
- Decision: ELIGIBLE, EXCLUDED, or UNCERTAIN
- Reasoning: 1-2 concise sentences grounded in the patient data
- Type: inclusion or exclusion

Finally, give an overall verdict (ELIGIBLE/EXCLUDED/UNCERTAIN), a confidence score 0.0–1.0, \
and a 1-2 sentence plain-language summary suitable for a clinician."""

_PRIMARY_MODEL = "llama-3.3-70b-versatile"
_FALLBACK_MODEL = "llama-3.1-8b-instant"


@lru_cache(maxsize=1)
def _get_llm() -> ChatGroq:
    return ChatGroq(
        model=_PRIMARY_MODEL,
        temperature=0,
        max_tokens=2048,
        groq_api_key=os.environ.get("GROQ_API_KEY"),
    )


@lru_cache(maxsize=1)
def _get_fallback_llm() -> ChatGroq:
    return ChatGroq(
        model=_FALLBACK_MODEL,
        temperature=0,
        max_tokens=2048,
        groq_api_key=os.environ.get("GROQ_API_KEY"),
    )


def check_eligibility(
    profile: PatientProfile,
    candidates: list[TrialCandidate],
    max_trials: int = 5,
) -> list[EligibilityResult]:
    results: list[EligibilityResult] = []
    for trial in candidates[:max_trials]:
        result = _evaluate_with_retry(profile, trial)
        results.append(result)
    return results


def _evaluate_with_retry(
    profile: PatientProfile,
    trial: TrialCandidate,
    max_attempts: int = 3,
) -> EligibilityResult:
    last_exc: Exception | None = None
    for attempt in range(max_attempts):
        try:
            llm = _get_llm() if attempt < 2 else _get_fallback_llm()
            structured_llm = llm.with_structured_output(EligibilityResult)
            result = _evaluate_single(structured_llm, profile, trial)
            if attempt > 0:
                logger.info("Eligibility check succeeded on attempt %d for %s", attempt + 1, trial.nct_id)
            return result
        except Exception as exc:
            last_exc = exc
            if attempt < max_attempts - 1:
                wait = 2 ** attempt
                logger.warning(
                    "Eligibility check attempt %d failed for %s (%s), retrying in %ds",
                    attempt + 1, trial.nct_id, type(exc).__name__, wait,
                )
                time.sleep(wait)

    logger.error("All eligibility check attempts failed for %s: %s", trial.nct_id, last_exc)
    return EligibilityResult(
        nct_id=trial.nct_id,
        overall="UNCERTAIN",
        criteria_results=[
            CriterionResult(
                criterion="Evaluation error",
                decision="UNCERTAIN",
                reasoning=f"Could not complete evaluation after {max_attempts} attempts: {str(last_exc)[:200]}",
                criterion_type="inclusion",
            )
        ],
        confidence=0.0,
        summary=f"Evaluation failed after {max_attempts} attempts. Manual review required.",
    )


def _evaluate_single(
    structured_llm,
    profile: PatientProfile,
    trial: TrialCandidate,
) -> EligibilityResult:
    patient_summary = _format_patient(profile)
    criteria_text = trial.eligibility_criteria[:3000]

    user_prompt = f"""PATIENT PROFILE:
{patient_summary}

CLINICAL TRIAL: {trial.title} ({trial.nct_id})
Phase: {trial.phase or 'Not specified'}
Target conditions: {', '.join(trial.conditions)}

ELIGIBILITY CRITERIA:
{criteria_text}

Evaluate this patient's eligibility for this trial. The nct_id field must be "{trial.nct_id}"."""

    response = structured_llm.invoke(
        [SystemMessage(content=SYSTEM_PROMPT), HumanMessage(content=user_prompt)]
    )

    if response.nct_id != trial.nct_id:
        response = response.model_copy(update={"nct_id": trial.nct_id})

    return response


def _format_patient(profile: PatientProfile) -> str:
    lines = [
        f"Patient ID: {profile.patient_id}",
        f"Age: {profile.age} years old",
        f"Sex: {profile.sex}",
        f"Conditions: {', '.join(profile.conditions) or 'None reported'}",
        f"ICD-10 codes: {', '.join(profile.icd10_codes) or 'None'}",
        f"Current medications: {', '.join(profile.medications) or 'None reported'}",
    ]
    if profile.labs:
        lab_str = ", ".join(f"{k}: {v}" for k, v in profile.labs.items())
        lines.append(f"Recent labs: {lab_str}")
    if profile.medical_history:
        lines.append(f"Medical history: {'; '.join(profile.medical_history[:5])}")
    return "\n".join(lines)
