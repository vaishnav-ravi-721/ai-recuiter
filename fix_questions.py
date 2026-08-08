with open('src/pages/Interview.tsx', 'r') as f:
    code = f.read()

old_questions = """                        {Array.isArray(jobData.questions) ? jobData.questions.map((q: any, i: number) => (
                          <li key={i}>{typeof q === 'string' ? q : q.question}</li>
                        )) : (typeof jobData.questions === 'string' ? <li>{jobData.questions}</li> : null)}"""

new_questions = """                        {jobData.questions && typeof jobData.questions === 'object' && !Array.isArray(jobData.questions) ? (
                          <>
                            {Object.entries(jobData.questions).map(([category, questions]: [string, any]) => (
                              <li key={category} className="mb-2">
                                <strong className="capitalize">{category}</strong>
                                <ul className="list-circle pl-5 mt-1 space-y-1">
                                  {Array.isArray(questions) ? questions.map((q: any, i: number) => (
                                    <li key={i}>{typeof q === 'string' ? q : q.question || JSON.stringify(q)}</li>
                                  )) : null}
                                </ul>
                              </li>
                            ))}
                          </>
                        ) : Array.isArray(jobData.questions) ? jobData.questions.map((q: any, i: number) => (
                          <li key={i}>{typeof q === 'string' ? q : q.question || JSON.stringify(q)}</li>
                        )) : (typeof jobData.questions === 'string' ? <li>{jobData.questions}</li> : null)}"""

code = code.replace(old_questions, new_questions)

with open('src/pages/Interview.tsx', 'w') as f:
    f.write(code)
