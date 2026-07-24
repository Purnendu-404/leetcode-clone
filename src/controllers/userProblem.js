import { submitBatch, getLangId } from "../utils/problemUtility"

const createProblem = async (req,res)=>{
    const {title, description, difficulty, tags, visibleTestCases, hiddenTestCases,startCode, referenceSolution, problemCreator } = req.body

    try{
        for(const {language, completeCode} in referenceSolution){
            const languageId = getLangId(language)
            const submission = visibleTestCases.map((ip, op)=>({
                    source_code: completeCode,
                    language_id: languageId,
                    stdin: input,
                    expected_output: output    
            }))
        }

        const submitResult = await submitBatch(submissions);

    } catch(err) {

    }
}